
import './Card.css';

function Card({ title, description, onAction, buttonText, imageUrl, status }) {
    return (
        <button className="card" onClick={onAction} type="button">
            {imageUrl && (
                <img
                    src={imageUrl}
                    alt=""
                    className="card-Image"
                />
            )}

            <div className="card-Content">

                <div className="card-Title-Container">
                    <h3 className="card-Title">
                        {title}
                    </h3>

                    {status && (
                        <span className="card-Status">
                            {status}
                        </span>
                    )}
                </div>

                <p className="card-Description">{description}</p>

                {buttonText && (
                    <span className="card-Button">
                        {buttonText} →
                    </span>
                )}

            </div>
        </button>
    );
}

export default Card;
