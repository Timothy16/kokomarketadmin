/** One tab in BaseSegmented. `alert` makes the count pill red (e.g. "Not accepted 1"). */
export interface SegmentedOption<V extends string> {
  value: V
  label: string
  count?: number
  alert?: boolean
}
