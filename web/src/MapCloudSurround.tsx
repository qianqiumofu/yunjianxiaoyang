import IntroCloud from './IntroCloud';

export default function MapCloudSurround(){
  return <div className="portal-map-cloud-surround" aria-hidden="true">
    <svg className="portal-map-cloud-left" viewBox="0 0 460 420">
      <IntroCloud x={100} y={98} s={.91} fill="#f9fbef" edge="#dbe5d7" line="#fffef3"/>
      <IntroCloud x={86} y={202} s={1.33} fill="#e0ebe0" edge="#cddcce" line="#f7faef"/>
      <IntroCloud x={169} y={301} s={1.12} fill="#f2f6e7" edge="#d6e2d2" line="#fffdf1"/>
    </svg>
    <svg className="portal-map-cloud-right" viewBox="0 0 460 420">
      <IntroCloud x={340} y={121} s={1.12} fill="#edf3e5" edge="#d7e3d6" line="#fffff3"/>
      <IntroCloud x={377} y={239} s={1.39} fill="#e2ebe1" edge="#cfded6" line="#f7faf0"/>
      <IntroCloud x={303} y={341} s={1.21} fill="#f1f5e9" edge="#d6e2d7" line="#fbfff4"/>
    </svg>
    <svg className="portal-map-cloud-bottom" viewBox="0 0 1000 240" preserveAspectRatio="xMidYMax meet">
      <IntroCloud x={135} y={133} s={1.34} fill="#e2ece4" edge="#d3e0d6" line="#f8fcf1"/>
      <IntroCloud x={903} y={141} s={1.51} fill="#f8faef" edge="#d6e1d7" line="#fffef5"/>
    </svg>
  </div>;
}
