import { Link, NavLink } from "react-router-dom";
import { CalendarDays, Heart, LogOut } from "lucide-react";
import { useLogout } from "../hooks/useLogout";
import { useAuthContext } from "../hooks/useAuthContext";
import Brand from "./Brand";
import styles from "./Navbar.module.css";

export default function Navbar() {
  const { logout, isPending, error } = useLogout();
  const { user } = useAuthContext();

  return (
    <header className={styles.navbar}>
      <div className={styles.inner}>
        <Link to="/" className={styles.logo}>
          <Brand />
        </Link>
        <nav aria-label="Main navigation">
          <NavLink to="/" end>
            <CalendarDays aria-hidden="true" />
            Planner
          </NavLink>
          <NavLink to="/favorites">
            <Heart aria-hidden="true" />
            Favorites
          </NavLink>
        </nav>
        <div className={styles.account}>
          {user?.email && (
            <>
              <span className={styles.avatar} aria-hidden="true">
                {user.email.charAt(0).toUpperCase()}
              </span>
              <span className={styles.email} title={user.email}>
                {user.email}
              </span>
            </>
          )}
          <button onClick={logout} disabled={isPending} aria-label="Sign out" title="Sign out">
            <LogOut aria-hidden="true" />
            <span>{isPending ? "Signing out…" : "Sign out"}</span>
          </button>
        </div>
      </div>
      {error && (
        <p className="error" role="alert">
          Sign out failed. Please try again.
        </p>
      )}
    </header>
  );
}
