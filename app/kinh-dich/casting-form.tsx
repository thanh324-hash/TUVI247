import { useState } from 'react';
import type { FormEvent } from 'react';
import { cast, castCoins, castMaiHoa } from '@/lib/iching/cast';
import type { Cast, LineValue } from '@/lib/iching/types';

const methods = {
  physical: 'Đồng xu thật',
  digital: 'Gieo xu trực tuyến',
  lines: 'Nhập sáu hào',
  mai: 'Mai Hoa theo số',
} as const;
type Method = keyof typeof methods;
type Coin = 2 | 3;

export const lineNames: Record<LineValue, string> = {
  6: 'Lão âm',
  7: 'Thiếu dương',
  8: 'Thiếu âm',
  9: 'Lão dương',
};

const emptyCoins = () => Array.from({ length: 6 }, (): Array<Coin | null> => [null, null, null]);
const emptyLines = () => Array.from({ length: 6 }, (): LineValue | null => null);

export function CastingForm({ onCast, onClear }: { onCast: (result: Cast) => void; onClear: () => void }) {
  const [method, setMethod] = useState<Method>('physical');
  const [coins, setCoins] = useState(emptyCoins);
  const [lines, setLines] = useState(emptyLines);
  const [error, setError] = useState('');
  const incomplete = method === 'physical' && coins.some(row => row.includes(null))
    || method === 'lines' && lines.includes(null);

  function clearResult() {
    setError('');
    onClear();
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (incomplete) return;
    setError('');
    try {
      if (method === 'physical') {
        onCast(cast(coins.map(row => row.reduce<number>((sum, face) => sum + (face ?? 0), 0))));
      } else if (method === 'digital') {
        const bytes = crypto.getRandomValues(new Uint8Array(18));
        let next = 0;
        onCast(castCoins(() => bytes[next++] / 256));
      } else if (method === 'lines') {
        onCast(cast(lines.map(value => Number(value))));
      } else {
        const data = new FormData(event.currentTarget);
        const moving = data.get('moving');
        onCast(castMaiHoa(Number(data.get('upper')), Number(data.get('lower')),
          moving === '' ? undefined : Number(moving)));
      }
    } catch (failure) {
      setError(failure instanceof RangeError ? failure.message : 'Không thể lập quẻ. Vui lòng thử lại.');
    }
  }

  return <form className="casting-form" onSubmit={submit} onReset={() => {
    setCoins(emptyCoins());
    setLines(emptyLines());
    clearResult();
  }}>
    <label className="cast-method">Phương pháp lập quẻ
      <select value={method} onChange={event => {
        setMethod(event.target.value as Method);
        clearResult();
      }}>
        {Object.entries(methods).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
      </select>
    </label>

    {method === 'physical' && <div className="coin-actions">
      <p>Tung ba đồng xu mỗi lượt. Chọn mặt ngửa (3 điểm) hoặc mặt sấp (2 điểm). Ghi sáu lượt từ hào dưới cùng lên hào trên cùng.</p>
      <div className="manual-cast">{coins.map((row, line) => <div className="manual-line" key={line}>
        <b>Hào {line + 1}{line === 0 ? ' · dưới cùng' : line === 5 ? ' · trên cùng' : ''}</b>
        <div className="coin-picks">{row.map((face, coin) => <div className="coin-pick" key={coin}>
          <small>Xu {coin + 1}</small>
          <div role="group" aria-label={`Hào ${line + 1}, xu ${coin + 1}`}>
            {([3, 2] as const).map(value => <button key={value} type="button" aria-pressed={face === value}
              className={face === value ? 'selected' : undefined} onClick={() => {
                setCoins(previous => previous.map((faces, i) => i === line
                  ? faces.map((current, j) => j === coin ? value : current)
                  : faces));
                clearResult();
              }}>{value === 3 ? 'Ngửa · 3' : 'Sấp · 2'}</button>)}
          </div>
        </div>)}</div>
        <span className="line-total">{row.includes(null) ? 'Chưa đủ 3 xu' : 'Tổng ' + row.reduce<number>((sum, face) => sum + (face ?? 0), 0)}</span>
      </div>)}</div>
    </div>}

    {method === 'digital' && <p className="cast-help">Trình duyệt tung ba đồng xu sáu lượt và lập hào từ dưới lên. Câu hỏi dùng cho phần diễn giải.</p>}

    {method === 'lines' && <>
      <p className="cast-help">Chọn giá trị từng hào theo thứ tự từ dưới lên.</p>
      <div className="cast-fields">{lines.map((value, line) => <label key={line}>Hào {line + 1}
        <select value={value ?? ''} required onChange={event => {
          const next = event.target.value;
          setLines(previous => previous.map((existing, i) => i === line ? (next ? Number(next) as LineValue : null) : existing));
          clearResult();
        }}>
          <option value="">Chọn hào</option>
          {([6, 7, 8, 9] as const).map(number => <option key={number} value={number}>{number} · {lineNames[number]}</option>)}
        </select>
      </label>)}</div>
    </>}

    {method === 'mai' && <>
      <div className="cast-fields">
        <label>Số thượng quái<input name="upper" required inputMode="numeric" pattern="[0-9]+" maxLength={16} onChange={clearResult}/></label>
        <label>Số hạ quái<input name="lower" required inputMode="numeric" pattern="[0-9]+" maxLength={16} onChange={clearResult}/></label>
        <label>Số chọn hào (tùy chọn)<input name="moving" inputMode="numeric" pattern="[0-9]+" maxLength={16} onChange={clearResult}/></label>
      </div>
      <p className="cast-help">Dùng thứ tự Bát Quái Tiên thiên. Nếu bỏ trống số thứ ba, tổng hai số đầu xác định hào động.</p>
    </>}

    <div className="manual-actions">
      <button className="primary" type="submit" disabled={incomplete}>{method === 'digital' ? 'Gieo quẻ' : 'Lập quẻ'} →</button>
      <button className="outline" type="reset">Xóa lượt gieo</button>
    </div>
    {error && <p className="error" role="alert">{error}</p>}
  </form>;
}
