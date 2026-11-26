const DEBUG_PARAM = 'debug';

/** True when the URL has `?debug=1`: bubble boxes are outlined and the worst-case name is used. */
export function useDebug(): boolean {
  return new URLSearchParams(window.location.search).get(DEBUG_PARAM) === '1';
}
