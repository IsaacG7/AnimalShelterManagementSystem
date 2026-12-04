//Created by Alex Livingston and Isaac Godsey
import './Footer.css'

//Footer component, displays contact information and a disclaimer
function Footer() {
  return (
      <footer className="Footer">

          <div className="Footer-Column">

              <h3>Animal Shelter</h3>

              <p>
                  Contact: EmailEX@Yahoo.com
                  (901)555-0101
              </p>

              <p>
                  1234 S Example Ave, Example City, EX
              </p>

          </div>

          <div className="Footer-Column">

              <h3>Animal Control - Springfield Animal Shelter</h3>

              <p><a href="http://health.springfieldmo.gov/animalcontrol">Greene County Animal Control</a></p>
              <p>(417)833-3592</p>
              <p>4002 N Farmer Ave, Springfield, MO 65803</p>

          </div>

          <div className="Footer-Column">

              <h3>Disclaimer</h3>
              <p>This is a finctional animal shelter created for a class project.</p>
              <p>No animals displayed on this site are eligible for real adoption.</p>
              <p>Any services displayed on this site are not available.</p>

          </div>

      </footer>
  );
}

export default Footer;