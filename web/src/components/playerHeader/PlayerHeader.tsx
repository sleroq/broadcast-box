import { ReactNode, useContext } from 'react';
import { LocaleContext } from '../../providers/LocaleProvider';

interface PlayerHeaderProps {
  children: ReactNode;
  headerType: 'Error' | 'Warning' | 'Success';
}

export default function PlayerHeader({ headerType, children }: PlayerHeaderProps) {
  const { locale: { player_header } } = useContext(LocaleContext);
  const styles = {
    Error: ['bg-red-500/15', player_header.error],
    Warning: ['bg-amber-500/15', player_header.warning],
    Success: ['bg-green-500/15', player_header.success],
  };
  const [color, label] = styles[headerType];
  return (
    <p role={headerType === 'Error' ? 'alert' : 'status'} className={`${color} rounded-xl p-4 whitespace-pre-wrap wrap-anywhere`}>
      <strong>{label}: </strong>{children}
    </p>
  );
}
