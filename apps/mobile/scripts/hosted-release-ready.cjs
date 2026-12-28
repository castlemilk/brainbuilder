/** What has to be true before the one release on a Mac that GitHub hosts. It gives back what's wrong, in words. */
const { readFileSync } = require('node:fs')
const { join } = require('node:path')

const only = { version: '1.0', build: '5' }
const wanted = ['Application checks', 'Scrolling lessons on desktop and mobile']

async function ready({ github, repo, sha, read = (path) => readFileSync(join(__dirname, '..', path), 'utf8') }) {
  const problems = []
  const { expo } = JSON.parse(read('app.json'))
  if (expo.version !== only.version || expo.ios.buildNumber !== only.build)
    problems.push(`This was only ever for ${only.version} (${only.build}), and the app is now ${expo.version} (${expo.ios.buildNumber}).`)

  const { data: { check_runs: checks } } = await github.rest.checks.listForRef({ ...repo, ref: sha, per_page: 100 })
  for (const name of wanted)
    if (!checks.some((one) => one.name === name && one.conclusion === 'success')) problems.push(`“${name}” hasn't passed on this commit.`)

  // GitHub makes an environment that isn't there, with nothing guarding it. So look before anything can name it.
  const environment = { ...repo, environment_name: 'testflight' }
  try {
    const { data } = await github.rest.repos.getEnvironment(environment)
    const reviewers = (data.protection_rules ?? []).find((one) => one.type === 'required_reviewers')
    if (!reviewers?.reviewers?.length) problems.push('The testflight environment has no required reviewer.')
    else if (reviewers.prevent_self_review) problems.push('“Prevent self-review” is on, so whoever starts this could never approve it.')
    const branches = data.deployment_branch_policy?.custom_branch_policies
      ? (await github.rest.repos.listDeploymentBranchPolicies(environment)).data.branch_policies : []
    if (branches.length !== 1 || branches[0].name !== 'main' || (branches[0].type ?? 'branch') !== 'branch') problems.push('The testflight environment has to allow the branch main, and nothing else.')
  } catch (error) {
    if (error.status !== 404) throw error
    problems.push('There’s no testflight environment yet.')
  }
  return problems
}

module.exports = { ready }
