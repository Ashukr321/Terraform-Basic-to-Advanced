# Terraform commands (CLI cheat sheet)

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
| `terraform -version` | Installed Terraform version aur provider versions dikhata hai. |
| `terraform -help` | Saari commands list karta hai. |
| `terraform <command> -help` | Ek command ka help, jaise `terraform plan -help`. |
| `terraform -install-autocomplete` | Shell mein tab completion on karta hai. |

## init

| Command | What it does |
|---|---|
| `terraform init` | Working folder initialise karta hai: providers aur modules download karta hai aur backend configure karta hai. |
| `terraform init -upgrade` | Providers aur modules ko constraints ke allowed newest versions par upgrade karta hai. |
| `terraform init -reconfigure` | Backend ko re-initialise karta hai aur purani backend settings ignore karta hai. |
| `terraform init -migrate-state` | State ko naye backend mein move karta hai (jaise local → S3). |
| `terraform init -backend=false` | Backend setup skip karta hai. CI mein quick `validate` ke liye useful. |
| `terraform init -backend-config=dev.hcl` | Backend settings ek file se pass karta hai. |

## Format and validate

| Command | What it does |
|---|---|
| `terraform fmt` | Current folder ki `.tf` files format karta hai. |
| `terraform fmt -recursive` | Sub-folders ko bhi format karta hai. |
| `terraform fmt -check` | Sirf formatting check karta hai aur agar koi file formatted nahi hai to error deta hai (CI ke liye). |
| `terraform validate` | Check karta hai ki configuration valid hai. |

## plan

| Command | What it does |
|---|---|
| `terraform plan` | Dikhata hai kya create, change ya destroy hoga. |
| `terraform plan -out=tfplan` | Plan ko file mein save karta hai. |
| `terraform plan -var="env=dev"` | Ek variable set karta hai. |
| `terraform plan -var-file="dev.tfvars"` | Variables ek file se set karta hai. |
| `terraform plan -target=aws_vpc.main` | Sirf ek resource ka plan banata hai (kam hi use karo). |
| `terraform plan -destroy` | Preview deta hai ki `destroy` kya remove karega. |
| `terraform plan -refresh-only` | Sirf state aur real infrastructure ke beech ka drift dikhata hai. |

## apply

| Command | What it does |
|---|---|
| `terraform apply` | Plan dikhata hai aur apply karne se pehle `yes` poochta hai. |
| `terraform apply tfplan` | Saved plan ko bina dobara poochhe apply karta hai. |
| `terraform apply -auto-approve` | Bina poochhe apply karta hai (sirf CI mein, dhyan se). |
| `terraform apply -replace=aws_instance.web` | Ek resource ko force karke destroy aur recreate karta hai (purane `taint` ki jagah). |
| `terraform apply -refresh-only` | Koi resource change kiye bina state ko real infrastructure ke match update karta hai. |
| `terraform apply -parallelism=5` | Ek saath kitne operations chalein ye limit karta hai (default 10). |

## destroy

| Command | What it does |
|---|---|
| `terraform destroy` | Saare managed resources delete karta hai (`yes` poochta hai). |
| `terraform destroy -target=aws_instance.web` | Sirf ek resource delete karta hai. |
| `terraform destroy -auto-approve` | Bina poochhe delete karta hai. |

## Inspect

| Command | What it does |
|---|---|
| `terraform show` | Current state ko readable form mein dikhata hai. |
| `terraform show tfplan` | Saved plan dikhata hai. |
| `terraform show -json` | Wahi output JSON mein. |
| `terraform output` | Saare outputs print karta hai. |
| `terraform output vpc_id` | Ek output print karta hai. |
| `terraform output -raw vpc_id` | Value ko bina quotes ke print karta hai (scripts ke liye). |
| `terraform graph` | Dependency graph DOT format mein print karta hai (`terraform graph \| dot -Tpng > graph.png`). |
| `terraform providers` | Configuration jo providers use karti hai unki list deta hai. |
| `terraform console` | Expressions aur functions test karne ke liye interactive shell. |

## State

| Command | What it does |
|---|---|
| `terraform state list` | State ke saare resources list karta hai. |
| `terraform state show aws_vpc.main` | Ek resource ki details dikhata hai. |
| `terraform state mv <old> <new>` | State mein resource ko rename ya move karta hai (jaise module ke andar). |
| `terraform state rm aws_vpc.main` | Resource ko delete kiye bina use manage karna band kar deta hai. |
| `terraform state pull` | Remote state ko stdout par print karta hai. |
| `terraform state push <file>` | Local state file ko backend par upload karta hai (dangerous). |
| `terraform state replace-provider <old> <new>` | State mein provider source badalta hai. |
| `terraform refresh` | Purani command. Iski jagah `terraform apply -refresh-only` use karo. |
| `terraform force-unlock <LOCK_ID>` | Atke hue state lock ko hata deta hai. |

## Import

| Command | What it does |
|---|---|
| `terraform import aws_vpc.main vpc-0abc123` | Pehle se exist karne wale resource ko state mein le aata hai. |
| `import {}` block + `terraform plan -generate-config-out=gen.tf` | Naya tareeka (Terraform 1.5+): code mein import karo aur uska HCL generate karo. |

```hcl
import {
  to = aws_vpc.main
  id = "vpc-0abc123"
}
```

## Workspaces

| Command | What it does |
|---|---|
| `terraform workspace list` | Workspaces list karta hai (`*` current wala mark karta hai). |
| `terraform workspace new dev` | Workspace banata hai aur usme switch kar deta hai. |
| `terraform workspace select prod` | Workspace switch karta hai. |
| `terraform workspace show` | Current workspace dikhata hai. |
| `terraform workspace delete dev` | Workspace delete karta hai. |

## Terraform Cloud / HCP and others

| Command | What it does |
|---|---|
| `terraform login` | HCP Terraform / Terraform Cloud ke liye API token save karta hai. |
| `terraform logout` | Saved token hata deta hai. |
| `terraform get` | Sirf modules download ya update karta hai. |
| `terraform test` | `.tftest.hcl` test files run karta hai (Terraform 1.6+). |
| `terraform providers lock` | Kai platforms ke liye `.terraform.lock.hcl` update karta hai. |
| `terraform taint` / `untaint` | Purani commands. Iski jagah `apply -replace` use karo. |

## Useful environment variables

| Variable | Use |
|---|---|
| `TF_LOG=DEBUG` | Debug logs on karta hai (`TRACE`, `DEBUG`, `INFO`, `WARN`, `ERROR`). |
| `TF_LOG_PATH=tf.log` | Logs ko file mein likhta hai. |
| `TF_VAR_env=dev` | Input variable `env` set karta hai. |
| `TF_CLI_ARGS_plan="-parallelism=5"` | Command mein default arguments add karta hai. |
| `TF_DATA_DIR` | `.terraform/` folder kahan store hoga ye badalta hai. |

PowerShell example: `$env:TF_LOG="DEBUG"; terraform plan`
