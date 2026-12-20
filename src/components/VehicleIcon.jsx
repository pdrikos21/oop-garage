// Simple SVG drawings, painted with the object's own color field.
export default function VehicleIcon({ className, color }) {
  const paint = color ?? '#3b82c4';

  if (className === 'Motorcycle' || className === 'Scooter') {
    const small = className === 'Scooter';
    return (
      <svg className="vehicle-icon" viewBox="0 0 120 60" aria-hidden="true">
        <circle cx="25" cy="44" r={small ? 9 : 12} className="wheel" />
        <circle cx="95" cy="44" r={small ? 9 : 12} className="wheel" />
        <path d={small ? 'M25 44 L45 44 L70 40 L90 20 L95 44' : 'M25 44 L50 26 L80 26 L95 44 M50 26 L62 44 L80 26'} className="frame" />
        <path d={small ? 'M40 40 L72 40 L70 32 L44 32 Z' : 'M48 22 Q65 12 82 22 Z'} fill={paint} className="body" />
        <path d={small ? 'M90 20 L84 10' : 'M80 26 L86 12 L94 12'} className="frame" />
      </svg>
    );
  }

  const race = className === 'RaceCar';
  return (
    <svg className="vehicle-icon" viewBox="0 0 120 60" aria-hidden="true">
      <path
        d={race ? 'M8 42 L14 30 L50 26 L66 16 L86 18 L112 32 L112 42 Z' : 'M8 42 L10 30 L30 26 L42 12 L80 12 L96 26 L112 30 L112 42 Z'}
        fill={paint}
        className="body"
      />
      {race ? (
        <path d="M6 30 L6 20 L20 20" className="frame" />
      ) : (
        <path d="M46 16 L60 16 L60 26 L38 26 Z M66 16 L78 16 L90 26 L66 26 Z" className="window" />
      )}
      <circle cx="30" cy="44" r="10" className="wheel" />
      <circle cx="90" cy="44" r="10" className="wheel" />
    </svg>
  );
}