export function Ticket() {
  return <div className="stock" aria-hidden="true">
    <span className="monogram" />
    <svg viewBox="0 0 420 180" fill="none" stroke="currentColor">
      {Array.from({length:58}, (_,i) => <path key={i} d={`M -8 ${60+i*2} C 90 ${-120+i*7} 190 ${380-i*9} 280 ${72+i} S 390 ${70-i*2} 440 ${i*3}`} />)}
    </svg>
    <span className="pass-barcode" />
  </div>;
}
