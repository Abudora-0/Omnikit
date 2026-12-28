import ipaddress
import socket
from urllib.parse import urlsplit


def check_url(url: str) -> str:
    """Accept only web links that point at the public internet.

    The URL ends up on a command line and is fetched from this machine, so it must
    not look like an option or resolve to something on the local network.
    """
    url = url.strip()
    parts = urlsplit(url)
    if parts.scheme not in ("http", "https") or not parts.hostname:
        raise ValueError("Enter a full link starting with http:// or https://")

    try:
        addresses = socket.getaddrinfo(parts.hostname, None)
    except (socket.gaierror, UnicodeError):
        raise ValueError("That website could not be found") from None

    if not all(ipaddress.ip_address(info[4][0]).is_global for info in addresses):
        raise ValueError("Links to local or private addresses are not allowed")
    return url
