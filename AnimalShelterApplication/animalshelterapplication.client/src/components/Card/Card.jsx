//Created by Alex Livingston and Isaac Godsey
import './Card.css';

//Card Component
function Card({ title, description, onAction, buttonText, imageUrl, status }) {
    return (
        //entire card is a button that triggers the onAction function when clicked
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
                    {
                    //If status is provided, display it in a span with the class "card-Status"
                    }
                    {status && (
                        <span className="card-Status">
                            {status}
                        </span>
                    )}
                </div>

                <p className="card-Description">{description}</p>
                {
                    //If buttonText is provided, display it in a span with the class "card-Button", gives and idea of what clicking the card will do, but the entire card is clickable
                }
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
