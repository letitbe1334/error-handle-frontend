export type LoadingShowFunction = (isNotShowLoading?: boolean) => void
export type LoadingHideFunction = () => void
export type LoadingAllHideFunction = () => void

export interface loading {
  loadingShow: LoadingShowFunction
  loadingHide: LoadingHideFunction
  loadingAllHide: LoadingAllHideFunction
}
