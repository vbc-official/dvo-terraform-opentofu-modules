import fs from "node:fs";
import path from "node:path";

export interface SkillInputSpec {
  field: string;
  detail: string;
}

export interface WorkflowStepSpec {
  stepTitle: string;
  actions: string[];
}

export interface SkillSpecification {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  language: string;
  inputsRequired: SkillInputSpec[];
  workflowSteps: WorkflowStepSpec[];
  rules: string[];
  pitfalls: string[];
  checklist: string[];
}

export interface ValidationSummary {
  slug: string;
  ready: boolean;
  readinessPercent: number;
  presentFields: string[];
  missingFields: string[];
}

export const SKILL_SPEC: SkillSpecification = {
  "id": "130",
  "slug": "dvo-terraform-opentofu-modules",
  "title": "Reusable Terraform and OpenTofu Infrastructure-as-Code Modules",
  "description": "Architects modular, state-safe Terraform and OpenTofu infrastructure code with remote state locking, strict variable validation, and automated plan/apply gates.",
  "category": "Cloud, DevOps & Platform",
  "language": "en",
  "nd30Compliant": false,
  "inputsRequired": [
    {
      "field": "Target Cloud & Providers",
      "detail": "Cloud providers (AWS, GCP, Azure, Cloudflare) and required provider version constraints."
    },
    {
      "field": "State Backend",
      "detail": "Remote backend type, bucket/container name, encryption key, and locking mechanism."
    },
    {
      "field": "Module Scope",
      "detail": "Resources to encapsulate, exposed inputs/outputs, and tagging conventions."
    },
    {
      "field": "CI/CD Execution Model",
      "detail": "OIDC workload identity, plan-on-PR, and manual approval for apply."
    }
  ],
  "workflowSteps": [
    {
      "stepTitle": "Design Module Interface and Directory Layout",
      "actions": [
        "Structure standard files: main.tf, variables.tf, outputs.tf, versions.tf, and README.md.",
        "Pin required_version and required_providers with pessimistic constraints (~>) in versions.tf."
      ]
    },
    {
      "stepTitle": "Configure Remote State and Environment Isolation",
      "actions": [
        "Set up separate state files per environment and component (networking, data, compute) to limit blast radius.",
        "Enable encryption and state locking on the backend configuration."
      ]
    },
    {
      "stepTitle": "Implement Guardrails and Validation",
      "actions": [
        "Add validation blocks on critical variables (CIDRs, environment names, instance sizes) and mark secrets sensitive = true.",
        "Apply lifecycle { prevent_destroy = true } on databases, KMS keys, and stateful storage buckets."
      ]
    },
    {
      "stepTitle": "Add Automated Static Analysis and Testing",
      "actions": [
        "Run terraform fmt -check, terraform validate, tflint, and tfsec/checkov in CI.",
        "Write native terraform test / tofu test assertions or ephemeral integration tests for modules."
      ]
    },
    {
      "stepTitle": "Establish Plan-Review-Apply Pipeline",
      "actions": [
        "Generate saved plan files on pull requests and post concise plan summaries as PR comments.",
        "Execute apply only from protected main branches after human approval using OIDC short-lived credentials."
      ]
    }
  ],
  "rules": [
    "Blast-radius rule: split state by lifecycle cadence (foundation/VPC vs data/RDS vs app/ECS) rather than one state per account.",
    "Zero static cloud keys in CI: authenticate via OIDC / Workload Identity Federation.",
    "Use moved {} blocks when refactoring resource addresses to avoid destructive recreate operations."
  ],
  "pitfalls": [
    "Using count instead of for_each on lists of resources, causing cascading recreations when an element is removed from the middle.",
    "Storing terraform.tfstate locally or without locking, leading to concurrent apply corruption.",
    "Hardcoding environment names or account IDs inside reusable modules instead of passing them as variables."
  ],
  "checklist": [
    "Version-pinned Terraform/OpenTofu module with variables, outputs, and validations",
    "Remote encrypted backend configuration with state locking",
    "CI pipeline running fmt, validate, tflint, security scan, and PR plan output",
    "Refactored state using moved blocks where applicable with clean zero-diff plan"
  ]
};

export function createInputTemplate(): Record<string, string> {
  const template: Record<string, string> = {};
  for (const item of SKILL_SPEC.inputsRequired) {
    template[item.field] = "";
  }
  return template;
}

export function validateSkillInput(payload: Record<string, unknown>): ValidationSummary {
  const presentFields: string[] = [];
  const missingFields: string[] = [];
  for (const item of SKILL_SPEC.inputsRequired) {
    const raw = payload[item.field];
    const hasValue = raw !== undefined && raw !== null && String(raw).trim().length > 0;
    if (hasValue) presentFields.push(item.field);
    else missingFields.push(item.field);
  }
  const total = SKILL_SPEC.inputsRequired.length;
  const readinessPercent = total > 0 ? Math.round((presentFields.length / total) * 1000) / 10 : 100;
  return { slug: SKILL_SPEC.slug, ready: missingFields.length === 0, readinessPercent, presentFields, missingFields };
}

function runCli(): void {
  const args = process.argv.slice(2);
  if (args.includes("--checklist")) {
    console.log(SKILL_SPEC.checklist.map((item, idx) => `${idx + 1}. [ ] ${item}`).join("\n"));
    return;
  }
  const tplIdx = args.indexOf("--template");
  if (tplIdx !== -1 && args[tplIdx + 1]) {
    const outPath = path.resolve(args[tplIdx + 1]);
    fs.writeFileSync(outPath, JSON.stringify(createInputTemplate(), null, 2) + "\n", "utf8");
    console.log("Wrote template:", outPath);
    return;
  }
  const valIdx = args.indexOf("--validate");
  if (valIdx !== -1 && args[valIdx + 1]) {
    const parsed = JSON.parse(fs.readFileSync(path.resolve(args[valIdx + 1]), "utf8")) as Record<string, unknown>;
    const result = validateSkillInput(parsed);
    console.log(JSON.stringify(result, null, 2));
    if (!result.ready) process.exitCode = 2;
    return;
  }
  console.log(JSON.stringify({
    id: SKILL_SPEC.id,
    slug: SKILL_SPEC.slug,
    title: SKILL_SPEC.title,
    category: SKILL_SPEC.category,
    inputs: SKILL_SPEC.inputsRequired.map((x) => x.field),
  }, null, 2));
}

if (process.argv[1] && process.argv[1].endsWith("skill_runner.ts")) {
  runCli();
}
