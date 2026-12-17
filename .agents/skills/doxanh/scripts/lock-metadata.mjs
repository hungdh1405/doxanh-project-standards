// Both project migration and user-scope snapshot resolution read this metadata.
// Only the migration path accepts legacy file lists and verifies their ownership.
function validRepositoryRoot(value) {
  return value === '.' || (typeof value === 'string' && value.split('/').every(part => part === '..'))
}

export function validateLockMetadata(lock, errors) {
  if (![1, 2, 3].includes(lock.schema_version)) {
    errors.push('lock schema_version must be 1, 2, or 3')
  }
  if (lock.name !== 'doxanh-project-standards') errors.push('lock name is invalid')
  if (!/^\d+\.\d+\.\d+$/u.test(lock.version ?? '')) errors.push('lock version is invalid')
  if (!validRepositoryRoot(lock.repository_root)) errors.push('lock repository_root is invalid')
  if ([2, 3].includes(lock.schema_version)) {
    if (lock.repository_skill_files !== undefined) {
      errors.push('schema 2 or 3 lock must not contain repository_skill_files')
    }
    if (
      !['doxanh', 'project-guideline-workflow'].includes(lock.skill?.name)
      || lock.skill?.distribution !== 'user-scope'
      || lock.skill?.repository_path !== `.agents/skills/${lock.skill?.name}`
      || !/^[a-f0-9]{64}$/u.test(lock.skill?.contract_sha256 ?? '')
    ) {
      errors.push('lock skill distribution metadata is invalid')
    }
  }
  if (lock.schema_version === 3) {
    if (lock.consumer_mode !== 'reference-only') {
      errors.push('schema 3 lock consumer_mode must be reference-only')
    }
    if (!/^[a-f0-9]{64}$/u.test(lock.guideline_package_sha256 ?? '')) {
      errors.push('schema 3 lock guideline_package_sha256 is invalid')
    }
    if (lock.project_files !== undefined || lock.project_template_sha256 !== undefined) {
      errors.push('schema 3 lock must not contain copied project files')
    }
  }
}

// Both inputs have already passed the package's three-integer version contract.
export function assertVersionTransition(current, target, rollbackTo) {
  if (rollbackTo !== undefined && rollbackTo !== target) {
    throw new Error(`rollback target ${rollbackTo} differs from the selected release ${target}`)
  }
  const installed = current.split('.').map(BigInt)
  const proposed = target.split('.').map(BigInt)
  const difference = installed.findIndex((part, index) => part !== proposed[index])
  if (difference !== -1 && installed[difference] > proposed[difference] && rollbackTo !== target) {
    throw new Error(`refusing downgrade from ${current} to ${target}. Use --rollback-to ${target} only for an approved rollback`)
  }
}
