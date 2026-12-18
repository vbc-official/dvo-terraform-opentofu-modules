<#
.SYNOPSIS
PowerShell runner for standalone skill repository dvo-terraform-opentofu-modules.
#>
[CmdletBinding()]
param(
    [ValidateSet('Info', 'Checklist', 'Template', 'Validate', 'InstallLocal', 'Playbook')]
    [string]$Mode = 'Info',
    [string]$Path = '',
    [string]$TargetDir = '.agents/skills/dvo-terraform-opentofu-modules'
)

$ErrorActionPreference = 'Stop'
$SkillId = '130'
$SkillSlug = 'dvo-terraform-opentofu-modules'
$RepoUrl = 'https://github.com/vbc-official/dvo-terraform-opentofu-modules.git'

$RequiredInputs = @(
    @{ Field = 'Target Cloud & Providers'; Detail = 'Cloud providers (AWS, GCP, Azure, Cloudflare) and required provider version constraints.' },
    @{ Field = 'State Backend'; Detail = 'Remote backend type, bucket/container name, encryption key, and locking mechanism.' },
    @{ Field = 'Module Scope'; Detail = 'Resources to encapsulate, exposed inputs/outputs, and tagging conventions.' },
    @{ Field = 'CI/CD Execution Model'; Detail = 'OIDC workload identity, plan-on-PR, and manual approval for apply.' }
)
$Checklist = @(
    'Version-pinned Terraform/OpenTofu module with variables, outputs, and validations',
    'Remote encrypted backend configuration with state locking',
    'CI pipeline running fmt, validate, tflint, security scan, and PR plan output',
    'Refactored state using moved blocks where applicable with clean zero-diff plan'
)

$WorkflowSteps = @(
    @{ Step = 'Design Module Interface and Directory Layout'; Actions = @('Structure standard files: main.tf, variables.tf, outputs.tf, versions.tf, and README.md.', 'Pin required_version and required_providers with pessimistic constraints (~>) in versions.tf.') },
    @{ Step = 'Configure Remote State and Environment Isolation'; Actions = @('Set up separate state files per environment and component (networking, data, compute) to limit blast radius.', 'Enable encryption and state locking on the backend configuration.') },
    @{ Step = 'Implement Guardrails and Validation'; Actions = @('Add validation blocks on critical variables (CIDRs, environment names, instance sizes) and mark secrets sensitive = true.', 'Apply lifecycle { prevent_destroy = true } on databases, KMS keys, and stateful storage buckets.') },
    @{ Step = 'Add Automated Static Analysis and Testing'; Actions = @('Run terraform fmt -check, terraform validate, tflint, and tfsec/checkov in CI.', 'Write native terraform test / tofu test assertions or ephemeral integration tests for modules.') },
    @{ Step = 'Establish Plan-Review-Apply Pipeline'; Actions = @('Generate saved plan files on pull requests and post concise plan summaries as PR comments.', 'Execute apply only from protected main branches after human approval using OIDC short-lived credentials.') }
)
$Rules = @(
    'Blast-radius rule: split state by lifecycle cadence (foundation/VPC vs data/RDS vs app/ECS) rather than one state per account.',
    'Zero static cloud keys in CI: authenticate via OIDC / Workload Identity Federation.',
    'Use moved {} blocks when refactoring resource addresses to avoid destructive recreate operations.'
)

switch ($Mode) {
    'Info' {
        [PSCustomObject]@{
            Id = $SkillId
            Slug = $SkillSlug
            Title = 'Reusable Terraform and OpenTofu Infrastructure-as-Code Modules'
            Category = 'Cloud, DevOps & Platform'
            RequiredInputs = $RequiredInputs.Count
            ChecklistItems = $Checklist.Count
            CloneCommand = "git clone $RepoUrl $TargetDir"
        } | Format-List
    }
    'Checklist' {
        for ($i = 0; $i -lt $Checklist.Count; $i++) {
            Write-Output ("{0}. [ ] {1}" -f ($i + 1), $Checklist[$i])
        }
    }
    'Playbook' {
        Write-Output "Playbook for $SkillSlug ($SkillId)"
        for ($i = 0; $i -lt $WorkflowSteps.Count; $i++) {
            Write-Output ("{0}. {1}" -f ($i + 1), $WorkflowSteps[$i].Step)
            foreach ($act in $WorkflowSteps[$i].Actions) { Write-Output "   - $act" }
        }
        Write-Output "Rules:"
        foreach ($r in $Rules) { Write-Output "  * $r" }
    }
    'Template' {
        $outPath = if ($Path) { $Path } else { "$SkillSlug-input.json" }
        $tpl = [ordered]@{}
        foreach ($item in $RequiredInputs) { $tpl[$item.Field] = '' }
        $tpl | ConvertTo-Json -Depth 4 | Set-Content -Path $outPath -Encoding UTF8
        Write-Output "Created template at $outPath"
    }
    'Validate' {
        if (-not $Path -or -not (Test-Path $Path)) { throw "Provide an existing JSON file via -Path." }
        $payload = Get-Content -Path $Path -Raw -Encoding UTF8 | ConvertFrom-Json
        $missing = @()
        $present = @()
        foreach ($item in $RequiredInputs) {
            $f = $item.Field
            $val = $payload.$f
            if ($null -eq $val -or [string]::IsNullOrWhiteSpace([string]$val)) { $missing += $f } else { $present += $f }
        }
        [PSCustomObject]@{ Skill = $SkillSlug; Ready = ($missing.Count -eq 0); Present = $present; Missing = $missing } | ConvertTo-Json -Depth 4
        if ($missing.Count -gt 0) { exit 2 }
    }
    'InstallLocal' {
        git clone $RepoUrl $TargetDir
    }
}
