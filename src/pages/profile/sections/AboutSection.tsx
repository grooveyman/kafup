import { Mail, MapPin, Phone } from "lucide-react";

const AboutSection: React.FC = () => (
    <div className="designer-about-section">
        <section className="designer-profile-panel designer-about-pitch">
            <h2>Pitch</h2>
            <p>No pitch added yet.</p>
        </section>

        <div className="designer-about-columns">
            <section className="designer-profile-panel designer-about-card">
                <h2>Contact</h2>
                <div className="designer-about-contact-list">
                    <span><Mail size={16} aria-hidden="true" />No email added</span>
                    <span><Phone size={16} aria-hidden="true" />No phone number added</span>
                    <span><MapPin size={16} aria-hidden="true" />No location added</span>
                </div>
            </section>

            <section className="designer-profile-panel designer-about-card">
                <div className="designer-about-links-heading">
                    <h2>Website &amp; socials</h2>
                    <a className="designer-about-add-links" href="https://kafupdesigner.vercel.app">
                        Add links
                    </a>
                </div>
                <p>No website or social links yet.</p>
            </section>
        </div>
    </div>
);

export default AboutSection;
