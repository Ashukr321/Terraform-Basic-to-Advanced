# Terraform Commands (CLI Cheat Sheet)

Full reference: https://developer.hashicorp.com/terraform/cli/commands

## Everyday workflow

```bash
terraform init        # 1. download providers/modules, set up the backend
terraform fmt         # 2. format code
terraform validate    # 3. check syntax
terraform plan        # 4. preview changes
terraform apply       # 5. make the changes
terraform destroy     # 6. delete everything (when you are done)
```

## Setup and installation checks

| Command | What it does |
|---|---|
| `terraform -version` | Shows the installed Terraform version and the provider versions. |
| `terraform -help` | Lists all commands. |
| `terraform <command> -help` | Help for one command, e.g. `terraform plan -help`. |
| `terraform -install-autocomplete` | Turns on tab completion in the shell. |

## init

| Command | What it does |
|---|---|
| `terraform init` | Initialises the working folder: downloads providers and modules and configures the backend. |
| `terraform init -upgrade` | Upgrades providers and modules to the newest versions the constraints allow. |
| `terraform init -reconfigure` | Re-initialises the backend and ignores the old backend settings. |
| `terraform init -migrate-state` | Moves state to a new backend (e.g. local → S3). |
| `terraform init -backend=false` | Skips backend setup. Useful for a quick `validate` in CI. |
| `terraform init -backend-config=dev.hcl` | Passes backend settings from a file. |

## Format and validate

| Command | What it does |
|---|---|
| `terraform fmt` | Formats `.tf` files in the current folder. |
| `terraform fmt -recursive` | Formats sub-folders too. |
| `terraform fmt -check` | Only checks formatting and returns an error if a file isn't formatted (for CI). |
| `terraform validate` | Checks that the configuration is valid. |

## plan

| Command | What it does |
|---|---|
| `terraform plan` | Shows what will be created, changed, or destroyed. |
| `terraform plan -out=tfplan` | Saves the plan to a file. |
| `terraform plan -var="env=dev"` | Sets a variable. |
| `terraform plan -var-file="dev.tfvars"` | Sets variables from a file. |
| `terraform plan -target=aws_vpc.main` | Plans only one resource (use rarely). |
| `terraform plan -destroy` | Previews what `destroy` would remove. |
| `terraform plan -refresh-only` | Shows only drift between the state and the real infrastructure. |

## apply

| Command | What it does |
|---|---|
| `terraform apply` | Shows the plan and asks for `yes` before applying. |
| `terraform apply tfplan` | Applies a saved plan without asking again. |
| `terraform apply -auto-approve` | Applies without asking (CI only, be careful). |
| `terraform apply -replace=aws_instance.web` | Forces one resource to be destroyed and recreated (replaces the old `taint`). |
| `terraform apply -refresh-only` | Updates the state to match the real infrastructure without changing any resources. |
| `terraform apply -parallelism=5` | Limits how many operations run at once (default 10). |

## destroy

| Command | What it does |
|---|---|
| `terraform destroy` | Deletes all managed resources (asks for `yes`). |
| `terraform destroy -target=aws_instance.web` | Deletes only one resource. |
| `terraform destroy -auto-approve` | Deletes without asking. |

## Inspect

| Command | What it does |
|---|---|
| `terraform show` | Shows the current state in readable form. |
| `terraform show tfplan` | Shows a saved plan. |
| `terraform show -json` | Same output as JSON. |
| `terraform output` | Prints all outputs. |
| `terraform output vpc_id` | Prints one output. |
| `terraform output -raw vpc_id` | Prints the value without quotes (for scripts). |
| `terraform graph` | Prints the dependency graph in DOT format (`terraform graph \| dot -Tpng > graph.png`). |
| `terraform providers` | Lists the providers the configuration uses. |
| `terraform console` | Interactive shell for testing expressions and functions. |

## State

| Command | What it does |
|---|---|
| `terraform state list` | Lists all resources in the state. |
| `terraform state show aws_vpc.main` | Shows the details of one resource. |
| `terraform state mv <old> <new>` | Renames or moves a resource in the state (e.g. into a module). |
| `terraform state rm aws_vpc.main` | Stops managing a resource without deleting it. |
| `terraform state pull` | Prints the remote state to stdout. |
| `terraform state push <file>` | Uploads a local state file to the backend (dangerous). |
| `terraform state replace-provider <old> <new>` | Changes the provider source in the state. |
| `terraform refresh` | Old command. Use `terraform apply -refresh-only` instead. |
| `terraform force-unlock <LOCK_ID>` | Removes a stuck state lock. |

## Import

| Command | What it does |
|---|---|
| `terraform import aws_vpc.main vpc-0abc123` | Brings an existing resource into the state. |
| `import {}` block + `terraform plan -generate-config-out=gen.tf` | The newer way (Terraform 1.5+): import in code and generate the HCL for it. |

```hcl
import {
  to = aws_vpc.main
  id = "vpc-0abc123"
}
```

## Workspaces

| Command | What it does |
|---|---|
| `terraform workspace list` | Lists workspaces (`*` marks the current one). |
| `terraform workspace new dev` | Creates a workspace and switches to it. |
| `terraform workspace select prod` | Switches workspace. |
| `terraform workspace show` | Shows the current workspace. |
| `terraform workspace delete dev` | Deletes a workspace. |

## Terraform Cloud / HCP and others

| Command | What it does |
|---|---|
| `terraform login` | Saves an API token for HCP Terraform / Terraform Cloud. |
| `terraform logout` | Removes the saved token. |
| `terraform get` | Downloads or updates modules only. |
| `terraform test` | Runs `.tftest.hcl` test files (Terraform 1.6+). |
| `terraform providers lock` | Updates `.terraform.lock.hcl` for several platforms. |
| `terraform taint` / `untaint` | Old commands. Use `apply -replace` instead. |

## Useful environment variables

| Variable | Use |
|---|---|
| `TF_LOG=DEBUG` | Turns on debug logs (`TRACE`, `DEBUG`, `INFO`, `WARN`, `ERROR`). |
| `TF_LOG_PATH=tf.log` | Writes the logs to a file. |
| `TF_VAR_env=dev` | Sets the input variable `env`. |
| `TF_CLI_ARGS_plan="-parallelism=5"` | Adds default arguments to a command. |
| `TF_DATA_DIR` | Changes where the `.terraform/` folder is stored. |

PowerShell example: `$env:TF_LOG="DEBUG"; terraform plan`
