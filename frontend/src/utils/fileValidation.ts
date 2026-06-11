const allowed = ['pdf', 'docx', 'xlsx', 'png', 'jpg', 'jpeg']

export function isAllowedFile(filename: string) {
  const ext = filename.split('.').pop()?.toLowerCase()
  return Boolean(ext && allowed.includes(ext))
}
