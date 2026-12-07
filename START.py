"""
This script launches the application and opens the main page default browser.
"""

import os
import time
import subprocess
import socket
import webbrowser
import argparse


def port_spec(raw_port: str) -> int:
    """
    validate user-provided port

    :param raw_port: `str`: user-provided argument
    :returns: `integer`: parsed port
    :raises ValueError: input is invalid
    """

    e: ValueError = ValueError('Port should be a number from 0 to 65536')
    if not raw_port.isdigit():
        raise e
    port: int = int(raw_port)
    if not 0 < port < 65536:
        raise e
    return port


def time_spec(raw_time: str) -> float:
    """
    validate user-provided time

    :param raw_time: `str`: user-provided argument
    :returns: positive `float`, parsed time
    :raises ValueError: input is invalid
    """

    if not raw_time.replace(".", "", 1).isdigit():
        raise ValueError('Time should be a positive number')
    return float(raw_time)


def try_to_connect(host: str, port: int, timeout: float) -> None:
    """
    try to establish connection with the server

    :param host: `str`: host name
    :param port: `int`: port to connect to
    :param timeout: `float`: cycle timeout
    :raises SystemExit: on user interrupt, timeout or if selected port is occupied
    """

    ATTEMPT_INTERVAL: float = min(.5, timeout)
    COUNT_START: float = time.time()
    MAX_DIGITS: int = len(str(timeout))
    GO_BACK: str = "\033[F\033[K"
    def time_spent() -> float:
        return time.time() - COUNT_START
    
    print("\n> Establishing connection\n")
    succeed: bool = False
    while time_spent() < timeout and not succeed:
        try:
            with socket.create_connection((host, port), timeout=ATTEMPT_INTERVAL):
                print("\n> Connection succeed")
                succeed = True
        except ConnectionRefusedError:
            try:
                time_left: int = int(timeout - time_spent())
                print(GO_BACK + f"> Timeout in: {time_left:>{MAX_DIGITS}}s")
                time.sleep(ATTEMPT_INTERVAL)
            except KeyboardInterrupt:
                raise SystemExit(GO_BACK + "> User interrupted")
        except OSError:
            raise SystemExit(GO_BACK + "> Port occupied")
    if not succeed:
        raise SystemExit(GO_BACK + "> Connection failed due to timeout")


def open_in_browser(url: str) -> None:
    """
    open url in standart webbrowser, use termux-open if launched in termux

    :url: `str`: page to open
    """

    print("\n> Launching browser\n")
    if os.environ.get('TERMUX_VERSION') is not None:
        print("\033[F> Termux detected\n")
        subprocess.run(["termux-open", url])
    else:
        webbrowser.open(url, new=0, autoraise=True)


if __name__ == "__main__":

    PATH_TO_SERVER: str = os.path.join("server", "server.js")
    HOST: str = "localhost"

    parser: argparse.ArgumentParser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("-l", "--lazy", action="store_true", help="don't open the browser")
    parser.add_argument("-p", "--port", default=7148, type=port_spec, help="change port to launch on (default: 7148)")
    parser.add_argument("-t", "--time", default=4, type=time_spec, help="change connection timeout in seconds (default: 4.0)")

    args: argparse.Namespace = parser.parse_args()

    print("> Launching server")
    launch_command: list[str] = ["node", PATH_TO_SERVER, HOST, str(args.port)]
    server: subprocess.Popen = subprocess.Popen(launch_command, cwd=".res")
    
    time.sleep(0.2)
    try_to_connect(HOST, args.port, args.time)
    if not args.lazy:
        open_in_browser(f"http://{HOST}:{args.port}/25285")
    
    try:
        server.wait()
    except KeyboardInterrupt:
        print("\n> User interrupted")
        server.terminate()
        server.wait()
