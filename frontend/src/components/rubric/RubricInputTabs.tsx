import { useState } from 'react'
import { Tabs, TabPanel } from '@/components/ui/Tabs'
import { RubricManualInput } from './RubricManualInput'
import { RubricUploadBox } from './RubricUploadBox'

export function RubricInputTabs() {
  const [tab, setTab] = useState('upload')
  return (
    <div>
      <Tabs tabs={[{ id: 'upload', label: 'Upload rubric file' }, { id: 'manual', label: 'Manual rubric input' }]} value={tab} onChange={setTab} />
      <TabPanel>{tab === 'upload' ? <RubricUploadBox /> : <RubricManualInput />}</TabPanel>
    </div>
  )
}
