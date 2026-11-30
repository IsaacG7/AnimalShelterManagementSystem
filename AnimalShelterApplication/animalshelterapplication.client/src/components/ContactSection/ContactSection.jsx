import './ContactSection.css';
import { MapPin, Phone, Clock, HeartHandshake, PawPrint, Share2 } from 'lucide-react';
function InfoCard({icon: Icon, title, children }) {
  return (

      <section className="info-card">

          <div className="info-card-header">
              <Icon strokeWidth={1.5} aria-hidden="true" />
              <h3>{title}</h3>
          </div>
          <div className="info-card-body">{children}</div>

      </section>


  );
}

function ContactSection() {

    return (<section className="contact-section" id="contact">

        <p className="contact-intro">
            Questions about adopting, volunteering, or a pet in need? Reach out or stop by
            during our hours below.
        </p>

        <div className="contact-cards">

            <InfoCard icon={MapPin} title="Visit Us">
                <address>

                    GL Animal Rescue<br />
                    1234 S Example Ave<br />
                    Springfield

                </address>
                <p className="note">Free parking is available in the front lot.</p>
            </InfoCard>

            <InfoCard icon={Clock} title="Hours of Operation">

                <ul className="hours-list">

                    <li> <span>Monday - Friday</span> <span>10:00 AM - 6:00 PM</span> </li>
                    <li><span>Saturday</span><span>10:00 AM – 5:00 PM</span></li>
                    <li><span>Sunday</span><span>12:00 PM – 4:00 PM</span></li>

                </ul>
                <p className="note">Adoptions end 30 minutes before closing. Closed on major holidays.</p>
            </InfoCard>

            <InfoCard icon={Phone} title="Call or Email">
                <p>

                    <strong>General:</strong><br />
                    <a href="tel:+19015550142">(901) 555-0102</a>

                </p>
                <p> 

                    <strong>Adoption questions:</strong><br />
                    <a href="mailto:adopt@example.org">adopt@example.org</a>

                </p>
                <p className="note">We reply to emails within 1–2 business days.</p>
            </InfoCard>

            <InfoCard icon={PawPrint} title="Found a Stray or Need to Rehome?">
                <p>

                    <strong>Found a stray:</strong> Call us before bringing the animal in so we
                    can check for a microchip and make sure we have space.

                </p>
                <p>

                    <strong>Rehoming a pet:</strong> Surrenders are by appointment only. Call{' '}
                    <a href="tel:+19015550143">(901) 555-0103</a> to schedule.

                </p>
            </InfoCard>

            <InfoCard icon={HeartHandshake} title="Volunteer, Foster & Donate">
                <p>

                    We run on volunteer power. Walk dogs, socialize cats, or open your home as a
                    foster.

                </p>
                <p>

                    <a href="mailto:volunteer@example.org">volunteer@example.org</a>

                </p>
                <p className="note">
                    Donations of food, blankets, and cleaning supplies are always welcome during
                    open hours.
                </p>
            </InfoCard>

            <InfoCard icon={Share2} title="Follow Us">

                <ul className="social-list">

                    <li><a href="#" aria-label="GL Animal Rescue on Facebook">Facebook</a></li>
                    <li><a href="#" aria-label="GL Animal Rescue on Instagram">Instagram</a></li>
                    <li><a href="#" aria-label="GL Animal Rescue on TikTok">TikTok</a></li>

                </ul>

                <p className="note">New arrivals and adoption success stories posted weekly.</p>
            </InfoCard>
        </div>

        <p className="emergency-note">

            <strong>After-hours emergency?</strong> For injured or sick animals outside our
            hours, contact your local animal control or nearest 24-hour emergency vet.

        </p>



    </section>
    )


}

export default ContactSection;