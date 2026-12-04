//Made by Isaac Godsey and Alexander Livingston
import "./SearchBar.css";
import { Search } from 'lucide-react'

//SearchBar component, displays a search input with a search icon
function SearchBar({ value, onChange }) {
    return (

        <div className="search-bar">

            <Search strokeWidth={ "1.5"} />
            <input
                type="search"
                placeholder="Search for animals by name or breed..."
                aria-label="Search for animals by name or breed"
                value={value}
                
                // Handle search input changes
                onChange={(e) => onChange(e.target.value)}
            />

        </div>

    )
    

}
export default SearchBar;
