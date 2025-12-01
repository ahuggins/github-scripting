# Github scripting

A simple repo I used to automate a little bit of PR creation on some repos.

You could script `gh` to get a list of repos and then run, but I found it simpler to just run the command:

`gh repo list AgencyPMG -L=2000 --json name,sshUrl`

And if you want pipe it to a file:

`gh repo list AgencyPMG -L=2000 --json name,sshUrl >> repos.json`

If you want to run the `pr.json` script on a single repo to test it out (in case there is an issue). Just replace the `repos.json` with `single.json` and put the repo json in the `single.json` file you want to test on.

The script will write the pr url in the `pr-urls.txt` file, with an `:eyes:` emoji shortcode preceding the url. Feel free to change that to whatever you want it to be.

> This assumes you have `gh` cli setup via homebrew or download. That it is available on PATH, and has authentication setup.

Also, I built this to copy the `upgrade-alli-ui.yml` file to each repo. Can change that to whatever you want as well.
