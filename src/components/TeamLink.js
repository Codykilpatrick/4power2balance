import React from 'react';

export default function TeamLink({
  name,
  children,
  className = ''
}) {

  const url = new URL(window.location.href);

  url.searchParams.set('team', name);

  url.hash = '';

  return (
    <a
      href={url.href}
      className={'team-profile-link ' + className}
    >
      {children || name}
    </a>
  );
}
