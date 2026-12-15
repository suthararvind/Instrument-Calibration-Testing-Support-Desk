import './Loader.css';

export default function Loader({ size = 'md', color, fullScreen = false, inline = false, text }) {
    const spinner = (
        <div
            className={`loader loader-${size}`}
            style={color ? { '--color': color } : undefined}
            role="status"
            aria-label="Loading"
        >
            <span className="circle" />
            <span className="circle" />
            <span className="circle" />
            <span className="circle" />
        </div>
    );

    if (inline) return spinner;

    const content = (
        <>
            {spinner}
            {text && <p className="loader-text">{text}</p>}
        </>
    );

    return fullScreen
        ? <div className="loader-overlay">{content}</div>
        : <div className="loader-wrapper">{content}</div>;
}