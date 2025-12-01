import { exec as execCb } from "child_process";
import { readFileSync } from "fs";

import { promisify } from "util";
const exec = promisify(execCb);

async function execAndLog(cmd) {
  const { stdout, stderr } = await exec(cmd);
  if (stdout) process.stdout.write(stdout);
  if (stderr) process.stderr.write(stderr);
}

const alsoFilter = [
  "alli-frontend-design-system",
  "alli-frontend-ui",
  "alli-frontend-codemod-remove-alli-ui",
  "alli-frontend-design-test",
  "alli-frontend-importmap",
  "alli-frontend-vscode-snippets",
  "alli-frontend-shared-dependencies",
  "alli-frontend-skeleton",
  "alli-frontend-test",
  "alli-frontend-admin",
  "alli-frontend-workflows",
  "alli-frontend-importmap-build-action",
];

const filename = "./single.json";

const allrepos = "./repos.json";

const repos = JSON.parse(readFileSync(allrepos))
  .filter((repo) => repo.name.startsWith("alli-frontend-"))
  .filter((repo) => !alsoFilter.includes(repo.name));

async function run() {
  for (const repo of repos) {
    const shortId = generateShortId();

    const branchname = `add-github-actions-workflow-${shortId}`;
    // clone the repo using gh tool
    await execAndLog(`echo "cloning ${repo.name}"`);
    await execAndLog(`gh repo clone ${repo.sshUrl}`);

    // create a new branch
    await execAndLog(`echo "creating branch"`);
    await execAndLog(`git -C ${repo.name} checkout -b ${branchname}`);

    // copy the file into the .github/workflows/ folder
    await execAndLog(`echo "copying workflow file"`);
    await execAndLog(
      `cp ./upgrade-alli-ui.yml ${repo.name}/.github/workflows/`
    );

    // // commit the file
    await execAndLog(`echo "committing changes"`);
    await execAndLog(`git -C ${repo.name} add .`);
    await execAndLog(`git -C ${repo.name} status`);
    await execAndLog(`echo adding commit message`);
    await exec(
      `git -C ${repo.name} commit -m "chore: add github actions workflow to upgrade alli-ui"`
    );

    // // push the branch
    await execAndLog(`echo "pushing branch"`);
    await exec(`git -C ${repo.name} push origin ${branchname}`);

    // // open a PR against main
    await execAndLog(`echo "opening PR"`);
    await exec(
      `gh pr create --repo ${repo.sshUrl} --title "chore: add github actions workflow to upgrade alli-ui" --body "This PR adds a GitHub Actions workflow that will automatically create PRs to upgrade alli-ui whenever a new version is released." --base main --head ${branchname}`
    );

    // print opened pr url
    await execAndLog(`echo "-----------------------------"`);
    await execAndLog(`echo "Here is the PR URL:"`);
    await execAndLog(
      `gh pr view ${branchname} --repo ${repo.sshUrl} --json url --jq .url`
    );
    await execAndLog(`echo "-----------------------------"`);

    await execAndLog(`echo "appending url to file"`);
    const prUrl = await exec(
      `gh pr view ${branchname} --repo ${repo.sshUrl} --json url --jq .url`
    );
    await execAndLog(`echo ":eyes: ${prUrl.stdout.trim()}" >> pr-urls.txt`);

    // delete the cloned repo
    await execAndLog(`echo "removing cloned repo"`);
    await execAndLog(`rm -rf ${repo.name}`);
  }
}

run();

function generateShortId() {
  return Math.random().toString(36).substring(2, 8) + Date.now().toString(36);
}
