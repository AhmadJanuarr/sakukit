import { PiHouseSimple } from "react-icons/pi";
import { Link, useMatches } from "react-router-dom";
import { Fragment } from "react/jsx-runtime";
import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "./Breadcrumb";

interface RouteHandle {
  title?: string;
  breadcrumb?: string;
}

export const RouteBreadcrumb = () => {
  const matches = useMatches();
  const crumbs = matches.flatMap((match) => {
    const handle = match.handle as RouteHandle | undefined;
    const label = handle?.breadcrumb ?? handle?.title;

    return label && match.pathname !== "/" ? [{ pathname: match.pathname, label }] : [];
  });

  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink render={<Link to="/" />}>
            <PiHouseSimple />
          </BreadcrumbLink>
        </BreadcrumbItem>
        {crumbs.length > 3 ? (
          <>
            {/* Tampilkan 2 crumb pertama */}
            {crumbs.slice(0, 2).map((crumb, index) => (
              <Fragment key={`${crumb.pathname}-${index}`}>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  {index === crumbs.length - 1 ? (
                    <BreadcrumbPage>{crumb.label}</BreadcrumbPage>
                  ) : (
                    <BreadcrumbLink render={<Link to={crumb.pathname} />}>{crumb.label}</BreadcrumbLink>
                  )}
                </BreadcrumbItem>
              </Fragment>
            ))}
            {crumbs.length > 3 && (
              <>
                <BreadcrumbSeparator />
                <BreadcrumbEllipsis />
              </>
            )}
            {crumbs.length > 0 && (
              <Fragment key={`${crumbs.length - 1}.pathname-${crumbs.length - 1}`}>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage>{crumbs[crumbs.length - 1].label}</BreadcrumbPage>
                </BreadcrumbItem>
              </Fragment>
            )}
          </>
        ) : (
          crumbs.map((crumb, index) => (
            <Fragment key={`${crumb.pathname}-${index}`}>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                {index === crumbs.length - 1 ? (
                  <BreadcrumbPage>{crumb.label}</BreadcrumbPage>
                ) : (
                  <BreadcrumbLink render={<Link to={crumb.pathname} />}>{crumb.label}</BreadcrumbLink>
                )}
              </BreadcrumbItem>
            </Fragment>
          ))
        )}
      </BreadcrumbList>
    </Breadcrumb>
  );
};
