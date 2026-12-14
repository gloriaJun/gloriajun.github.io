const sensitivePath = /^(?:\.github\/|\.coderabbit\.yaml$|(?:.*\/)?AGENTS\.md$|apps\/devlog\/(?:next\.config\.[^/]+$|(?:src\/)?(?:pages|content)\/|(?:scripts|libs)\/))/;

const postPath = /^content\/posts\/.*\.md$/i;

const documentation = /^(?:docs\/.*\.md|(?:README|CHANGELOG)\.md)$/i;

function isSensitive(file) {
  return [file.filename, file.previous_filename].filter(Boolean).some(path =>
    sensitivePath.test(path) || (postPath.test(path) && file.postBodyOnly !== true)
  );
}

function isDocumentation(file) {
  return !file.previous_filename && (
    file.postBodyOnly === true ||
    (['added', 'modified'].includes(file.status) && documentation.test(file.filename))
  );
}

function classifyRisk(files) {
  if (files.some(isSensitive)) return 'orange';

  if (files.length > 0 && files.every(isDocumentation)) return 'green';

  return 'yellow';
}

async function readFrontMatter(github, repo, path, ref) {
  const { data } = await github.rest.repos.getContent({ ...repo, path, ref });

  if (data.type !== 'file' || data.encoding !== 'base64') return null;

  const lines = Buffer.from(data.content, 'base64').toString('utf8').split(/\r?\n/);
  const opening = lines[0].replace(/^\uFEFF/, '');

  if (!opening.startsWith('---')) return '';

  const closing = lines.findIndex((line, index) => index > 0 && line.startsWith('---'));

  return closing === -1 ? null : [opening, ...lines.slice(1, closing + 1)].join('\n');
}

async function listPullFiles(github, pull, pr) {
  const files = await github.paginate(github.rest.pulls.listFiles, { ...pull, per_page: 100 });

  if (files.length !== pr.changed_files) {
    throw new Error('Could not read the complete list of changed files.');
  }

  const { owner, repo } = pull;

  for (const file of files) {
    if (file.status !== 'modified' || !postPath.test(file.filename)) continue;

    const [before, after] = await Promise.all([
      readFrontMatter(github, { owner, repo }, file.filename, pr.base.sha),
      readFrontMatter(github, { owner, repo }, file.filename, pr.head.sha),
    ]);

    file.postBodyOnly = before !== null && before === after;
  }

  return files;
}

module.exports = { classifyRisk, isSensitive, listPullFiles };
