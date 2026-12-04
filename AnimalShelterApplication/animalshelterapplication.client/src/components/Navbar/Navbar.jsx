//Created by Alex Livingston and Isaac Godsey
//import the styling
import './Navbar.css';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Show, SignInButton, UserButton, useAuth } from '@clerk/react';
import MyApplicationsPanel from '../MyApplicationsPanel/MyApplicationsPanel';
import MyFavoritesPanel from '../MyFavoritesPanel/MyFavoritesPanel';
import { getIsAdmin } from '../../services/AdminService';
import { ClipboardPen, Star } from 'lucide-react';

//function for the navigation bar component, has no parameters as it is the same for users
function Navbar() {

    const { getToken, isSignedIn } = useAuth();

    // only admins get to see the admin link
    const [isAdmin, setIsAdmin] = useState(false);

    useEffect(() => {
        async function checkAdmin() {
            try {
                // ask the server if the signed in user is an admin
                const token = await getToken();
                const result = await getIsAdmin(token);
                setIsAdmin(result);
            } catch (error) {
                console.error(error);
                setIsAdmin(false);
            }
        }

        if (isSignedIn) {
            checkAdmin();
        }

        // this runs when the user signs out so the next person to sign in never sees the old answer
        return () => setIsAdmin(false);
    }, [isSignedIn]);

    return (

        <header className="site-header">

            <nav className="navbar">


                <Link className="brand" to="/">
                    <span className="brand-icon">🐾</span>
                    <span>GL Animal Rescue</span>
                </Link>



                <div className="nav-links">
                    <Link to="/adopt">Adopt</Link>
                    <Link to="/volunteer">Volunteer</Link>
                    <Link to="/about">About</Link>

                    {/* the server checks the role again on every admin request so this link is only for convenience */}
                    {isSignedIn && isAdmin && <Link to="/admin">Admin</Link>}
                </div>


                <Show when="signed-out">
                    <div className="nav-auth">
                        <SignInButton>
                            <button className="nav-login">
                                Log In
                            </button>
                        </SignInButton>

                        <Link to="/sign-up" className="nav-register">
                            Register
                        </Link>
                    </div>
                </Show>

                <Show when="signed-in">
                    <UserButton>

                        {/* adds a my applications tab to the sidebar of the account popup */}
                        <UserButton.UserProfilePage
                            label="My Applications"
                            url="applications"
                            labelIcon={<ClipboardPen size={16} strokeWidth={1.5} />}>

                            <MyApplicationsPanel />

                        </UserButton.UserProfilePage>

                        {/* adds a my favorites tab to the sidebar of the account popup */}
                        <UserButton.UserProfilePage
                            label="My Favorites"
                            url="favorites"
                            labelIcon={<Star size={16} strokeWidth={1.5} />}>

                            <MyFavoritesPanel />

                        </UserButton.UserProfilePage>

                    </UserButton>
                </Show>

            </nav>

        </header>

    );
}

export default Navbar;
