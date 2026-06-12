import { EventEmitter } from "node:events";
import path from "node:path";
import { config } from "../config/config.js";
import { db, mutate, mutateServiceDb, serviceDb } from "../lib/db.js";
import { routeConfidence } from "./confidenceRouter.js";
import { runGradingPipeline } from "./gradingPipeline.js";
import { id, nowIso } from "../lib/utils.js";

const emitter = new EventEmitter();
const queue = [];
const jobs = new Map();
let activeWorkers = 0;

function snapshotFromStore(store, submissionId) {
  const submission = store.submissions.find((item) => item.id === submissionId);
  if (!submission) return null;
  const grading = serviceDb("grading").gradings.find((item) => item.submissionId === submissionId);
  return {
    submissionId,
    status: submission.status,
    reviewDecision: submission.reviewDecision || null,
    queueState: submission.processing?.queueState || null,
    stage: submission.processing?.stage || null,
    attempts: submission.processing?.attempts || 0,
    jobId: submission.processing?.jobId || null,
    lastError: submission.processing?.lastError || null,
    updatedAt: submission.processing?.updatedAt || submission.updatedAt || submission.createdAt,
    ocrConfidence: submission.confidence || 0,
    gradingStatus: grading?.status || null,
    gradingConfidence: grading?.confidence || null,
    gradingId: grading?.id || null,
  };
}

function emitSnapshot(submissionId) {
  const snapshot = snapshotFromStore(db(), submissionId);
  if (snapshot) emitter.emit(`submission:${submissionId}`, snapshot);
}

function updateSubmissionProcessing(submissionId, updater) {
  const updated = mutate((store) => {
    const submission = store.submissions.find((item) => item.id === submissionId);
    if (!submission) return null;
    submission.processing = submission.processing || {};
    updater(submission, store);
    submission.updatedAt = nowIso();
    return submission;
  });
  if (updated) emitSnapshot(submissionId);
  return updated;
}

async function processSubmissionJob(job) {
  updateSubmissionProcessing(job.submissionId, (submission) => {
    submission.status = "processing";
    submission.processing.queueState = "running";
    submission.processing.stage = "ocr";
    submission.processing.attempts = job.attempts;
    submission.processing.updatedAt = nowIso();
    submission.processing.lastError = null;
  });

  const submissionStore = db();
  const submission = submissionStore.submissions.find((item) => item.id === job.submissionId);
  if (!submission) throw Object.assign(new Error("Submission not found"), { status: 404 });
  const exam = submissionStore.exams.find((item) => item.id === submission.examId);
  const rubric = serviceDb("rubric").rubrics.find((item) => item.id === exam?.rubricId);
  const imagePaths = (submission.images || []).map((storedName) => path.join(config.uploadDir, path.basename(storedName)));

  const pipeline = await runGradingPipeline({ submission, exam, rubric, imagePaths });

  updateSubmissionProcessing(job.submissionId, (nextSubmission) => {
    nextSubmission.ocrText = pipeline.ocrText;
    nextSubmission.confidence = pipeline.ocrConfidence;
    nextSubmission.processing.stage = "routing";
    nextSubmission.processing.provider = pipeline.provider;
    nextSubmission.processing.updatedAt = nowIso();
  });

  const routing = routeConfidence({
    exam,
    rubric,
    scores: pipeline.scores,
    ocrConfidence: pipeline.ocrConfidence,
    gradingConfidence: pipeline.gradingConfidence,
  });

  let grading;
  mutateServiceDb("grading", (gradingStore) => {
    grading = gradingStore.gradings.find((item) => item.submissionId === job.submissionId);
    if (!grading) {
      grading = {
        id: id("grading"),
        submissionId: job.submissionId,
        annotations: [],
        createdAt: nowIso(),
      };
      gradingStore.gradings.push(grading);
    }

    Object.assign(grading, {
      totalScore: pipeline.totalScore,
      maxScore: pipeline.maxScore,
      scores: pipeline.scores,
      overallFeedback: pipeline.overallFeedback,
      aiProvider: pipeline.provider,
      confidence: routing.combinedConfidence >= 0.8 ? "high" : routing.combinedConfidence >= 0.5 ? "medium" : "low",
      numericConfidence: routing.combinedConfidence,
      status: routing.gradingStatus,
      updatedAt: nowIso(),
    });

    if (routing.decision === "auto_approved") {
      grading.finalTotalScore = pipeline.totalScore;
      grading.finalFeedback = pipeline.overallFeedback;
    }
  });

  updateSubmissionProcessing(job.submissionId, (nextSubmission) => {
    nextSubmission.status = routing.submissionStatus;
    nextSubmission.reviewDecision = routing.decision;
    nextSubmission.processing.queueState = "completed";
    nextSubmission.processing.stage = "completed";
    nextSubmission.processing.attempts = job.attempts;
    nextSubmission.processing.updatedAt = nowIso();
    nextSubmission.processing.routing = routing;
  });
}

function scheduleRetry(job, message) {
  updateSubmissionProcessing(job.submissionId, (submission) => {
    submission.status = "queued";
    submission.processing.queueState = "retrying";
    submission.processing.stage = "queued";
    submission.processing.attempts = job.attempts;
    submission.processing.lastError = message;
    submission.processing.updatedAt = nowIso();
  });
  const delay = config.queueRetryBackoffMs * job.attempts;
  setTimeout(() => {
    queue.push(job);
    pumpQueue();
  }, delay);
}

async function runJob(job) {
  activeWorkers += 1;
  job.status = "running";
  job.attempts += 1;
  try {
    await processSubmissionJob(job);
    job.status = "completed";
  } catch (error) {
    const message = error?.message || "Submission processing failed";
    if (job.attempts <= config.queueRetryLimit) {
      job.status = "retrying";
      scheduleRetry(job, message);
      return;
    }
    job.status = "failed";
    updateSubmissionProcessing(job.submissionId, (submission) => {
      submission.status = "failed";
      submission.processing.queueState = "failed";
      submission.processing.stage = "failed";
      submission.processing.attempts = job.attempts;
      submission.processing.lastError = message;
      submission.processing.updatedAt = nowIso();
    });
  } finally {
    activeWorkers -= 1;
    pumpQueue();
  }
}

function pumpQueue() {
  while (activeWorkers < config.queueConcurrency && queue.length > 0) {
    const nextJob = queue.shift();
    void runJob(nextJob);
  }
}

export function enqueueSubmissionProcessing(submissionId, reason = "initial") {
  const job = {
    id: id("job"),
    submissionId,
    reason,
    status: "queued",
    attempts: 0,
    createdAt: nowIso(),
  };
  jobs.set(job.id, job);
  updateSubmissionProcessing(submissionId, (submission) => {
    submission.status = "queued";
    submission.processing.jobId = job.id;
    submission.processing.queueState = "queued";
    submission.processing.stage = "queued";
    submission.processing.reason = reason;
    submission.processing.attempts = 0;
    submission.processing.lastError = null;
    submission.processing.updatedAt = nowIso();
  });
  queue.push(job);
  pumpQueue();
  return job;
}

export function getSubmissionStatus(submissionId) {
  return snapshotFromStore(db(), submissionId);
}

export function subscribeToSubmission(submissionId, listener) {
  const eventName = `submission:${submissionId}`;
  emitter.on(eventName, listener);
  return () => emitter.off(eventName, listener);
}

export function publishSubmissionStatus(submissionId) {
  emitSnapshot(submissionId);
}
