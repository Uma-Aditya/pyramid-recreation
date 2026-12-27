const repeat = (count, render) => Array.from({ length: count }, (_, i) => render(i));

function Campus() {
  return (
    <>
      <path d="M30 177h260M40 171h240M50 165h220M44 76l116-49 116 49ZM62 72l98-40 98 40ZM44 81h232v6H44z" />
      <circle cx="160" cy="56" r="9" />
      {repeat(6, i => (
        <g key={i} transform={`translate(${56+i*38} 87)`}>
          <path d="M0 0h18v5H0zM3 5l-1 67h14L15 5M0 72h18v6H0zM6 8v61M9 8v61M12 8v61" />
        </g>
      ))}
    </>
  );
}

function Towers() {
  return (
    <>
      <path d="M37 177h246M59 177V80l56-22v119M115 58l31 11v108M131 63V38l54-20 41 16v57M185 18v159M208 177V96l46-17v98M254 79l16 7v91" />
      {repeat(11, i => <path key={i} d={`M64 ${85+i*8}l46 ${-18+i*1.55} M120 ${67+i*10}l21 ${8-i*.7} M152 ${40+i*12}l28 ${-10+i*.9} M213 ${101+i*7}l36 ${-13+i*1.2}`} />)}
      {repeat(5, i => <path key={i} d={`M${191+i*7} ${28+i*2.8}V${171-(i>2?82:0)}`} />)}
    </>
  );
}

function Bridge() {
  return (
    <>
      <path d="M15 132h290v5H15zM77 156V45h8v111M235 156V45h8v111M14 126Q55 107 77 52M85 52Q160 182 235 52M243 52Q265 107 306 126M69 161h24M227 161h24" />
      {repeat(19, i => {
        const t = (i+1)/20;
        return <path key={i} d={`M${85+150*t} ${52+260*t*(1-t)}V132`} />;
      })}
      {repeat(4, i => <path key={i} d={`M${38+i*8} ${169+i*5}h${244-16*i}`} />)}
    </>
  );
}

function Platforms() {
  return repeat(5, i => (
    <g key={i} transform={`translate(0 ${i*22})`}>
      <path d="M54 57l106-41 106 41-106 41Z" />
      <path d="M74 57l86-33 86 33-86 33Z" opacity=".45" />
    </g>
  ));
}

const drawings = { '01': Campus, '02': Towers, '03': Bridge, '04': Platforms };

export function OfferingArt({ number }) {
  const Drawing = drawings[number];
  if (!Drawing) return null;
  return (
    <svg className="offering-art" viewBox="0 0 320 208" fill="none" stroke="currentColor" aria-hidden="true">
      <g strokeDasharray="2 4" opacity=".45">
        <path d="M160 0v208M0 177h320M0 57h320" />
        <circle cx="160" cy="104" r="98" />
      </g>
      <g className="offering-lines"><Drawing /></g>
    </svg>
  );
}
