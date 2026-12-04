//Created by Alex Livingston and Isaac Godsey
import './Carousel.css';
import { useState } from 'react';

//Carousel Component, takes cards as children and displays them in a carousel format with navigation arrows and indicators
function Carousel({ children, heading }) {
    const [currentIndex, setCurrentIndex] = useState(0);
    //Ensure children is an array, even if only one child is passed
    const cards = Array.isArray(children) ? children : [children];
    //If there are no cards, return null to avoid rendering an empty carousel
    if (cards.length === 0) {
        return null;
    }

    //Function to show the previous card in the carousel, wraps around to the last card if at the beginning
    function showPrevious() {
        setCurrentIndex(
            (prevIndex) => (prevIndex - 1 + cards.length) % cards.length
        );
    }

    //Function to show the next card in the carousel, wraps around to the first card if at the end
    function showNext() {
        setCurrentIndex(
            (prevIndex) => (prevIndex + 1) % cards.length
        );
    }

    return (
        <section className="Carousel">

            <h2>{heading}</h2>

            <div className="carousel-content">

                <button
                    className="carousel-arrow"
                    onClick={showPrevious}
                    aria-label="Previous card"
                    type="button"
                >
                    &#10094;
                </button>

                {cards[currentIndex]}

                <button
                    className="carousel-arrow"
                    onClick={showNext}
                    aria-label="Next card"
                    type="button"
                >
                    &#10095;
                </button>

            </div>
            {
                //display indicators for each card in the carousel, highlighting the current card
            }
            <div className="carousel-indicators">
                {cards.map((card, index) => (
                    <button
                        key={index}
                        className={index === currentIndex ? 'active' : ''}
                        onClick={() => setCurrentIndex(index)}
                        aria-label={`Show card ${index + 1}`}
                        type="button"
                    />
                ))}
            </div>

        </section>
    );
}

export default Carousel;