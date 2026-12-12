const AUTHOR = 'yusra Shafi';

export default function Footer() {
  return (
    <div className="signature">
      Designed &amp; built by <b>{AUTHOR}</b> · {new Date().getFullYear()}
    </div>
  );
}