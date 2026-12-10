/** Official lotus used on the desk intro. */

export function LotusMark() {
  return (
    <img
      className="desk-lotus-mark-img"
      src={`${import.meta.env.BASE_URL}desk/lotus-mark.png?v=glow`}
      alt=""
      draggable={false}
    />
  );
}
