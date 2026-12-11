export default function SiteBrand() {
  return <a className="portal-brand" href="./">
    <span aria-hidden="true">☁ </span>云间寻小羊<small>在文物里，慢慢遇见吉祥</small>
  </a>;
}

export function HomeLink(){
  return <a className="site-home-link" href="./" aria-label="返回主界面" title="返回主界面">
    <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z"/>
    </svg>
  </a>;
}
