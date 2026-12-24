import { setSex, useSex } from '../sex';
export default function SexToggle() {
  const sex = useSex();
  return (
    <fieldset>
      <legend>Body</legend>
      {(['male', 'female'] as const).map((s) => <button key={s} type="button" aria-pressed={sex === s} onClick={() => setSex(s)}>{s === 'male' ? 'Male' : 'Female'}</button>)}
    </fieldset>
  );
}
