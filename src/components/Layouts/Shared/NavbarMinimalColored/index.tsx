import React, { useEffect, useState } from "react";
import { Tooltip, UnstyledButton, Stack } from "@mantine/core";
import classes from "./NavbarMinimalColored.module.css";

export type NavbarLinkProps = {
  icon: React.ReactNode;
  label: string;
  link: string;
  id?: string;
  active?: boolean;
  align?: string;
  web?: boolean;
  hide?: boolean;
  onClick?(e: NavbarLinkProps): void;
  onPrefetch?(): void;
};

function NavbarLink(props: NavbarLinkProps) {
  const { icon: Icon, label, active, onClick, onPrefetch } = props;
  return (
    <Tooltip label={label} position="right" offset={8} transitionProps={{ duration: 0 }}>
      <UnstyledButton
        aria-label={label}
        aria-current={active ? "page" : undefined}
        onClick={() => {
          onClick && onClick(props);
        }}
        onMouseEnter={() => {
          onPrefetch && onPrefetch();
        }}
        onFocus={() => {
          onPrefetch && onPrefetch();
        }}
        className={classes.link}
        data-active={active || undefined}
        data-rainbow-bg={true}
      >
        {Icon}
      </UnstyledButton>
    </Tooltip>
  );
}

export interface NavbarMinimalColoredProps {
  links: NavbarLinkProps[];
  /** Id of the link for the current route. When given, the highlight follows it. */
  activeId?: string;
}

export function NavbarMinimalColored({ links, activeId }: NavbarMinimalColoredProps) {
  const [active, setActive] = useState(activeId || "home");

  useEffect(() => {
    if (activeId) setActive(activeId);
  }, [activeId]);

  const GetActiveLinkByAlign = (align: "top" | "bottom") => {
    if (!links) return <></>;

    return links
      .filter((link) => link.align == align && !link.hide)
      .map((link) => (
        <NavbarLink
          {...link}
          key={link.label}
          active={link.id === active && !link.web}
          onClick={() => {
            setActive(link.id || "");
            link.onClick && link.onClick(link);
          }}
        />
      ));
  };

  return (
    <nav className={classes.navbar}>
      <div className={classes.navbarMain}>
        <Stack justify="center" gap={2}>
          {GetActiveLinkByAlign("top")}
        </Stack>
      </div>

      <Stack justify="center" gap={2} className={classes.navbarFoot}>
        {GetActiveLinkByAlign("bottom")}
      </Stack>
    </nav>
  );
}

