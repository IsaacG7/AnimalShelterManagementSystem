import "./SearchBar.css";
import { Search } from 'lucide-react'
function SearchBar() {
    return (

        <div className="search-bar">

            <Search strokeWidth={ "1.5"} />
            <input 
                type="search"
                placeholder="Search for animals by name or breed..."
                aria-label="Search for animals by name or breed"/>

        </div>

    )
    

}
export default SearchBar;
