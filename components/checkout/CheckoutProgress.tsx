const STEPS = ['Bag', 'Address', 'Payment', 'Confirm'];

/** Steps up to and including `reached` (0-based) are filled black. */
export default function CheckoutProgress({ reached }: { reached: number }) {
  return (
    <nav className='co-progress' aria-label='Checkout progress'>
      <ol>
        {STEPS.map((label, i) => {
          const active = i <= reached;
          return (
            <li key={label} className={active ? 'is-active' : ''} aria-current={i === reached ? 'step' : undefined}>
              <span className='co-step-num' aria-hidden>{i + 1}</span>
              <span className='co-step-label'>{label}</span>
              {i < STEPS.length - 1 && <span className={`co-step-line${i < reached ? ' is-active' : ''}`} aria-hidden />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
