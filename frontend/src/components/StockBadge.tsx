import type { StockStatus } from '../types';
import { stockLabel } from '../utils/format';

interface Props {
  status: StockStatus;
}

export default function StockBadge({ status }: Props) {
  return (
    <span className={`pill ${status}`}>
      {stockLabel[status]}
    </span>
  );
}