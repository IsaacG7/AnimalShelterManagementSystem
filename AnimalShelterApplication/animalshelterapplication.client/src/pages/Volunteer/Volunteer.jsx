//Created by Alex Livingston and Isaac Godsey
import './Volunteer.css';
import Card from '../../components/Card/Card';
import Hero from '../../components/Hero/Hero';
import image from '../../assets/images.jpg';
import Footer from '../../components/Footer/Footer';
import EventsDisplay from '../../components/EventsDisplay/EventsDisplay';
function Volunteer() {
  return (

      <main className="Volunteer">

          <Hero
              label="Volunteer"
              title="Lend a Paw."
              description="GL Animal Rescue runs on volunteers. Whether you have two hours a week or a spare room for a foster, 
                           there's a way to help animals in the Springfield area find their forever homes. No experience needed, 
                           just a love of animals and a willingness to show up."
              image={image}
          />

          <section className="volunteer-start" id="get-started">

              <Card
                  title="How how to become a Volunteer"
                  description="1. Email us  2. Attend a 1-hour orientation  3. Start your first shift"
                  buttonText="Volunteer with us"
                  onAction={() =>
                      (window.location.href = 'mailto:animalsheltergl@gmail.com?subject=Volunteer%20Interest')
                  }
              />


          </section>

          <EventsDisplay/>

          <Footer />

      </main>

  
  );
}

export default Volunteer;