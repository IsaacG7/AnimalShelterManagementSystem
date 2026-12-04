//Created by Alex Livingston and Isaac Godsey
import "./Hero.css"

//Hero component, displays a hero section with a label, title, description, button, and image
function Hero({ label, title, description, buttonText, buttonLink, image, imageAlt="" }) {
  return (

    <section className="hero">

          <div className="hero-content">

              <p className="hero-label">{label}</p>

              <h1>{title}</h1>

              <p className="hero-description">
                  {description}
              </p>

              {buttonText && (
                  <a href={buttonLink} className="hero-button">
                      {buttonText}
                  </a>
              )}
          </div>
          {
              //If an image is provided, display it in a div with the class "hero-image"
          }
          {image && (
              <div className="hero-image">

                  <img src={image} alt={imageAlt}/>

              </div>
          )}

    </section>

  );
}

export default Hero;