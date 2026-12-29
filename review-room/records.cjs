/*
 * Public observations only. Each comparison has a separate numbering scheme.
 * The text is paraphrased from the two decision snapshots and their corrections.
 * Each ledger entry has ID, provider page(s), subject, observation and confidence.
 * Braces in the prose identify the adjacent citation, with an optional @source.
 */
const workshop = {
  slug: 'review', file: 'index.html', name: 'Code review',
  companies: ['GitHub', 'GitLab'],
  context: 'For a small robotics lab’s first open-source workshop',
  title: 'Where should a lab teach code review?',
  lead: '**Try GitHub Free first** if a public project needs room for any number of collaborators. {F07,F09–F10} **GitLab Free** also supports discussion and suggestions on a public project. {F16,F28–F30}',
  description: 'A comparison of GitHub and GitLab for a public robotics workshop. See which code review features allow feedback and when a review can block a merge.',
  focus: 'Hosted services',
  sources: {
    A1: ['About GitHub', 'https://github.com/about'],
    A2: ['GitHub pricing', 'https://github.com/pricing'],
    A3: ['Pull request reviews', 'https://docs.github.com/en/pull-requests/reference/pull-request-reviews'],
    B1: ['About GitLab', 'https://about.gitlab.com/'],
    B2: ['GitLab pricing', 'https://about.gitlab.com/pricing/'],
    B3: ['Merge request reviews', 'https://docs.gitlab.com/user/project/merge_requests/reviews/']
  },
  facts: [
    ['F01','A2','Audience','GitHub Free addresses individuals and organizations.'],
    ['F02','A1','Audience','GitHub lists small and medium teams as customers.'],
    ['F03','A1','Audience','GitHub also addresses enterprises.'],
    ['F04','B2','Audience','GitLab Free addresses individuals working on personal projects and open source.'],
    ['F05','B1','Audience','GitLab lists small businesses as an audience.'],
    ['F06','B1','Audience','GitLab also addresses enterprises.'],
    ['F07','A2','Pricing','GitHub advertises Free at $0.'],
    ['F08','A2','Pricing','GitHub lists Team at $4 per user per month.'],
    ['F09','A2','Access','Free allows unlimited public repositories.'],
    ['F10','A2','Access','Free allows unlimited collaborators on public repositories.'],
    ['F11','A2','Plans','GitHub offers security add-ons.'],
    ['F12','A2','Business model','The combination of Free and paid plans suggests a freemium model. The share of revenue from each plan is unknown.','Inferred'],
    ['F13','B2','Pricing','GitLab advertises Free at $0 per user per month.'],
    ['F14','B2','Pricing','GitLab lists Premium at $29 per user per month, billed annually.'],
    ['F15','B2','Pricing','GitLab quotes Ultimate individually.'],
    ['F16','B2','Access','The five-user limit for GitLab.com Free applies to private top-level groups. Public top-level groups fall outside that limit.'],
    ['F17','B2','Plans','GitLab sells credits for additional AI features.'],
    ['F18','B2','Business model','The combination of Free and paid subscriptions suggests a freemium model. Revenue by plan is unknown.','Inferred'],
    ['F19','A1','Positioning','GitHub presents its platform as a place to develop, scale and deliver software securely.'],
    ['F20','A3','Review','GitHub documents code review through pull requests.'],
    ['F21','A3','Review','Reviewers can comment on individual lines.'],
    ['F22','A3','Review','Reviewers can suggest code changes.'],
    ['F23','A3','Review','A reviewer can record an approval.'],
    ['F24','A3','Review','A reviewer can request changes.'],
    ['F24a','A3','Enforcement','A request to change code alone does not establish that a merge will be blocked. The required rules matter.','Inferred'],
    ['F24b','A3','Enforcement','Repository administrators can configure required approvals before a merge.'],
    ['F25','A2','Positioning','GitHub describes public repositories as a way to host open-source code.'],
    ['F26','B1','Positioning','GitLab emphasizes software engineering across an organization with AI agents.'],
    ['F27','B1','Positioning','GitLab presents planning, version control and continuous integration and delivery as parts of one platform.'],
    ['F28','B3','Review','GitLab documents ordinary merge request reviews on Free, Premium and Ultimate.'],
    ['F29','B3','Review','Reviewers can comment on a merge request.'],
    ['F30','B3','Review','Reviewers can suggest changes that authors can apply.'],
    ['F31','B3','Review','Reviewers can record an approval.'],
    ['F32','B3','Enforcement','Blocking a merge with Request changes requires Premium or Ultimate and a reviewer who can approve merge requests.'],
    ['F32a','B3','Enforcement','Availability of comments on Free does not imply the ability to block a merge with Request changes. The latter has a separate plan requirement.','Inferred'],
    ['F33','A','Adoption','Share of robotics labs using GitHub.','Unknown'],
    ['F34','B','Adoption','Share of robotics labs using GitLab.','Unknown'],
    ['F35','A','Revenue','Actual revenue by GitHub plan.','Unknown'],
    ['F36','B','Revenue','Actual revenue by GitLab plan.','Unknown'],
    ['F37','A','Learning','Time this lab would need to learn the GitHub workflow.','Unknown'],
    ['F38','B','Learning','Time this lab would need to learn the GitLab workflow.','Unknown'],
    ['F39','A','Outcomes','How effectively this lab would review code with GitHub.','Unknown'],
    ['F40','B','Outcomes','How effectively this lab would review code with GitLab.','Unknown']
  ],
  rows: [
    ['Who it serves',
      'Individuals and organizations, including small teams and enterprises. {F01,F02–F03}',
      'Individuals, open-source contributors, small businesses and enterprises. {F04,F05–F06}'],
    ['How it presents itself',
      'A place to develop and deliver software securely and host open-source projects. {F19,F25}',
      'A platform combining planning, code and continuous delivery with AI agents. {F26–F27}'],
    ['Listed plans',
      '**Free costs $0.** Team lists at $4 per user per month. Security add-ons are available. {F07–F08,F11}',
      '**Free costs $0.** Premium lists at $29 per user per month, **billed annually**. Ultimate has custom pricing. AI credits are available separately. {F13–F15,F17}'],
    ['Public participation',
      'Free allows unlimited public repositories and unlimited collaborators on them. {F09–F10}',
      'The five-user limit on Free applies to private top-level groups. It excludes public top-level groups. {F16}'],
    ['Review tools',
      'A pull request allows line comments, suggested edits and approvals. {F20–F23}',
      'A merge request allows comments, suggested edits and approvals. {F28–F31}'],
    ['What blocks a merge',
      'Reviewers can request changes. Whether that stops a merge depends on the configured review rules. {F24–F24b}',
      'Blocking a merge with **Request changes** requires Premium or Ultimate and a reviewer with approval permission. {F32–F32a}']
  ],
  caveat: 'Prices are in US dollars. These paid tiers have separate terms. Check the features and billing period before comparing costs. {F08,F14}',
  unknown: 'The pages do not establish adoption by robotics labs, revenue by plan, or how quickly and effectively this lab would learn to review code. {F33–F40}',
  follow: [
    'Will this group need a private rehearsal?',
    'Should feedback have the power to block a merge?',
    'How will the lab measure learning time and review quality?'
  ],
  fair: [
    'Have we held both services to the same public workshop requirements?',
    'Are we keeping ordinary feedback separate from an enforced review rule?'
  ],
  next: ['pickups.html', 'See the book exchange comparison']
};

const pickups = {
  slug: 'pickups', file: 'pickups.html', name: 'Book pickups',
  companies: ['Trello','Todoist'],
  context: 'For four volunteers coordinating a book exchange',
  title: 'Which board should track pickups?',
  lead: '**Try Trello Free first** if the group wants an explicit board limit and a shared place to assign pickups. {F03–F05} **Todoist Beginner** also fits four people in a shared personal project. Test the board together before rollout. {F09–F10,F13–F14@B2}',
  description: 'Trello Free and Todoist Beginner for four volunteers sharing one pickup board. Compare assignment, capacity and the scope of each published limit.',
  focus: 'One shared board',
  sources: {
    A1: ['Trello overview', 'https://trello.com/'],
    A2: ['Trello pricing', 'https://trello.com/pricing'],
    B1: ['Todoist overview', 'https://www.todoist.com/'],
    B2: ['Todoist pricing', 'https://www.todoist.com/pricing']
  },
  facts: [
    ['F01','A1','Audience','Trello addresses individuals and small teams organizing their work.'],
    ['F02','A2','Plans','Trello lists Free at $0 and paid Standard, Premium and Enterprise plans.'],
    ['F03','A2','Capacity','Free allows up to 10 collaborators per Workspace.'],
    ['F04','A2','Capacity','Free allows up to 10 boards per Workspace.'],
    ['F05','A2','Assignment','Free includes unlimited cards as well as assignees and due dates.'],
    ['F06','A1','Positioning','Trello describes visual task management as a way to track progress.'],
    ['F07','B1','Audience','Todoist addresses individuals and teams organizing tasks and daily work.'],
    ['F08','B2','Plans','Todoist lists Beginner at $0 and paid Pro and Business subscriptions.'],
    ['F09','B2','Capacity','Beginner lists five personal projects.'],
    ['F10','B2','Capacity','Beginner lists five people per personal project.'],
    ['F11','B2','Outside pilot','Beginner lists five team projects. This pilot uses a personal project.'],
    ['F12','B2','Outside pilot','The team-wide limit is 1,000 people with a maximum of five guests. This gives no per-project allowance for this pilot.'],
    ['F13','B1 B2','Assignment','Todoist promotes shared task ownership. Its Beginner column marks Assigned tasks as available.'],
    ['F14','B2','Board layout','The Beginner column marks Board layout as available. A separate board-count limit remains unknown.','Stated / Unknown']
  ],
  rows: [
    ['Who it serves',
      'Individuals and small teams organizing work. {F01}',
      'Individuals and teams organizing daily tasks. {F07}'],
    ['How it presents itself',
      'Visual task management to track progress. {F06}',
      'Shared tasks with individual ownership. {F13@B1}'],
    ['Listed plans',
      '**Free costs $0.** Paid options include Standard, Premium and Enterprise. {F02}',
      '**Beginner costs $0.** Paid options include Pro and Business. {F08}'],
    ['People',
      'Up to 10 collaborators per Workspace on Free. {F03}',
      'Up to five people per personal project on Beginner. {F10}'],
    ['Board capacity',
      'Up to 10 boards per Workspace on Free. {F04}',
      'Five personal projects. Board layout is available. A separate board limit is unknown. {F09,F14}'],
    ['Assigning pickups',
      'Free includes assignees and due dates, with unlimited cards. {F05}',
      'Beginner lists assigned tasks as available. Check the workflow on a shared personal project. {F13@B2}'],
    ['Proposed setup',
      'One Workspace board shared by all four volunteers. {F03–F05}',
      'One personal project shared by all four volunteers in board view. {F09–F10,F13–F14@B2}']
  ],
  caveat: 'The limits use different units. A Workspace, a personal project and a board each have their own scope. {F03–F04,F09–F10,F14}',
  unknown: 'The pages leave a separate Todoist board limit unresolved. They do not establish how the features work in every team project or how either tool will feel to the volunteers. {F13–F14@B2}',
  follow: [
    'Can all four people edit the same board without upgrading?',
    'Can each volunteer assign and reassign a pickup?',
    'Can everyone move a pickup from waiting to assigned to collected?'
  ],
  fair: [
    'Did both tools face the same four-person, one-board, free-plan test?',
    'Would equal results in a shared personal project change the first choice?'
  ],
  next: ['index.html', 'See the code review comparison']
};

module.exports = [workshop,pickups];
