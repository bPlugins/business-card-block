import { Outlet, Link, useLocation } from "react-router-dom";
import { __ } from "@wordpress/i18n";

import Header from "../../../../bpl-tools/Admin/Header";

const Layout = (props) => {
  const { isPremium, extraRoutes = [] } = props;

  const location = useLocation();

  // Built inside the component so the labels are translated at render, after
  // WordPress has printed the locale data for this script.
  const navigation = [
    { name: __("Welcome", "business-card-block"), href: "/welcome" },
    { name: __("Blocks", "business-card-block"), href: "/blocks" },
    { name: __("Demos", "business-card-block"), href: "/demos" },
    { name: __("Pricing", "business-card-block"), href: "/pricing" },
    {
      name: __("Feature Comparison", "business-card-block"),
      href: "/feature-comparison",
    },
    // Screens added by Business Card Block Pro, if it is installed.
    ...extraRoutes.map(({ path, name }) => ({ name, href: `/${path}` })),
  ];

  return (
    <div className="bPlDashboard bPlDashboardV4">
      <Header {...props}>
        <nav className="bPlDashboardNav">
          {navigation
            ?.filter(
              (item) =>
                !isPremium ||
                !["/purchase", "/pricing", "/feature-comparison"].includes(
                  item.href,
                ),
            ) // Upgrade links are noise once Pro is installed
            ?.map((item, index) => (
              <Link
                key={index}
                to={item.href}
                className={`navLink ${
                  location.pathname === item.href ? "active" : ""
                }`}
              >
                {item.name}
              </Link>
            ))}
        </nav>
      </Header>

      <main className="bPlDashboardMain">
        <Outlet />
      </main>
    </div>
  );
};
export default Layout;
