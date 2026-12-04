# Terraform कमांड (CLI चीट शीट)

पूरा reference: https://developer.hashicorp.com/terraform/cli/commands

## रोज़ का workflow

```bash
terraform init        # 1. download providers/modules, set up the backend
terraform fmt         # 2. format code
terraform validate    # 3. check syntax
terraform plan        # 4. preview changes
terraform apply       # 5. make the changes
terraform destroy     # 6. delete everything (when you are done)
```

## Setup और installation की जाँच

| Command | क्या करता है |
|---|---|
| `terraform -version` | इंस्टॉल किया हुआ Terraform version और provider versions दिखाता है। |
| `terraform -help` | सभी commands की सूची दिखाता है। |
| `terraform <command> -help` | किसी एक command की help, जैसे `terraform plan -help`। |
| `terraform -install-autocomplete` | shell में tab completion चालू करता है। |

## init

| Command | क्या करता है |
|---|---|
| `terraform init` | working folder को initialise करता है: providers और modules download करता है और backend configure करता है। |
| `terraform init -upgrade` | providers और modules को constraints के अनुसार सबसे नए versions पर upgrade करता है। |
| `terraform init -reconfigure` | backend को दोबारा initialise करता है और पुरानी backend settings को अनदेखा करता है। |
| `terraform init -migrate-state` | state को नए backend में ले जाता है (जैसे local → S3)। |
| `terraform init -backend=false` | backend setup छोड़ देता है। CI में जल्दी `validate` चलाने के लिए उपयोगी। |
| `terraform init -backend-config=dev.hcl` | backend settings किसी फ़ाइल से देता है। |

## Format और validate

| Command | क्या करता है |
|---|---|
| `terraform fmt` | मौजूदा फ़ोल्डर की `.tf` फ़ाइलों को format करता है। |
| `terraform fmt -recursive` | sub-folders को भी format करता है। |
| `terraform fmt -check` | सिर्फ़ formatting जाँचता है और कोई फ़ाइल format नहीं है तो error देता है (CI के लिए)। |
| `terraform validate` | जाँचता है कि configuration सही (valid) है। |

## plan

| Command | क्या करता है |
|---|---|
| `terraform plan` | दिखाता है कि क्या बनेगा, बदलेगा या हटेगा। |
| `terraform plan -out=tfplan` | plan को एक फ़ाइल में सेव करता है। |
| `terraform plan -var="env=dev"` | एक variable की value देता है। |
| `terraform plan -var-file="dev.tfvars"` | variables की values फ़ाइल से देता है। |
| `terraform plan -target=aws_vpc.main` | सिर्फ़ एक resource का plan बनाता है (कम ही इस्तेमाल करें)। |
| `terraform plan -destroy` | पहले से दिखाता है कि `destroy` क्या हटाएगा। |
| `terraform plan -refresh-only` | state और असली infrastructure के बीच सिर्फ़ drift दिखाता है। |

## apply

| Command | क्या करता है |
|---|---|
| `terraform apply` | plan दिखाता है और apply करने से पहले `yes` पूछता है। |
| `terraform apply tfplan` | सेव किया हुआ plan बिना दोबारा पूछे apply करता है। |
| `terraform apply -auto-approve` | बिना पूछे apply करता है (सिर्फ़ CI में, सावधानी से)। |
| `terraform apply -replace=aws_instance.web` | एक resource को जबरन हटाकर दोबारा बनवाता है (पुराने `taint` की जगह)। |
| `terraform apply -refresh-only` | कोई resource बदले बिना state को असली infrastructure के अनुसार update करता है। |
| `terraform apply -parallelism=5` | एक साथ चलने वाले operations की संख्या सीमित करता है (default 10)। |

## destroy

| Command | क्या करता है |
|---|---|
| `terraform destroy` | सभी managed resources हटाता है (`yes` पूछता है)। |
| `terraform destroy -target=aws_instance.web` | सिर्फ़ एक resource हटाता है। |
| `terraform destroy -auto-approve` | बिना पूछे हटाता है। |

## Inspect (जाँच-पड़ताल)

| Command | क्या करता है |
|---|---|
| `terraform show` | मौजूदा state को पढ़ने लायक रूप में दिखाता है। |
| `terraform show tfplan` | सेव किया हुआ plan दिखाता है। |
| `terraform show -json` | वही आउटपुट JSON में देता है। |
| `terraform output` | सभी outputs print करता है। |
| `terraform output vpc_id` | एक output print करता है। |
| `terraform output -raw vpc_id` | value को बिना quotes के print करता है (scripts के लिए)। |
| `terraform graph` | dependency graph को DOT format में print करता है (`terraform graph \| dot -Tpng > graph.png`)। |
| `terraform providers` | configuration जिन providers का उपयोग करती है उनकी सूची दिखाता है। |
| `terraform console` | expressions और functions को आज़माने के लिए interactive shell। |

## State

| Command | क्या करता है |
|---|---|
| `terraform state list` | state में मौजूद सभी resources की सूची दिखाता है। |
| `terraform state show aws_vpc.main` | एक resource का पूरा ब्योरा दिखाता है। |
| `terraform state mv <old> <new>` | state में किसी resource का नाम बदलता है या उसे ले जाता है (जैसे module के अंदर)। |
| `terraform state rm aws_vpc.main` | resource को हटाए बिना उसे manage करना बंद कर देता है। |
| `terraform state pull` | remote state को stdout पर print करता है। |
| `terraform state push <file>` | local state फ़ाइल को backend पर upload करता है (ख़तरनाक)। |
| `terraform state replace-provider <old> <new>` | state में provider का source बदलता है। |
| `terraform refresh` | पुराना command। इसकी जगह `terraform apply -refresh-only` इस्तेमाल करें। |
| `terraform force-unlock <LOCK_ID>` | अटका हुआ state lock हटाता है। |

## Import

| Command | क्या करता है |
|---|---|
| `terraform import aws_vpc.main vpc-0abc123` | किसी मौजूदा resource को state में लाता है। |
| `import {}` block + `terraform plan -generate-config-out=gen.tf` | नया तरीका (Terraform 1.5+): import को code में लिखें और उसका HCL अपने-आप बनवाएँ। |

```hcl
import {
  to = aws_vpc.main
  id = "vpc-0abc123"
}
```

## Workspaces

| Command | क्या करता है |
|---|---|
| `terraform workspace list` | workspaces की सूची दिखाता है (`*` मौजूदा workspace को दर्शाता है)। |
| `terraform workspace new dev` | नया workspace बनाता है और उस पर switch करता है। |
| `terraform workspace select prod` | workspace बदलता है। |
| `terraform workspace show` | मौजूदा workspace दिखाता है। |
| `terraform workspace delete dev` | एक workspace हटाता है। |

## Terraform Cloud / HCP और अन्य

| Command | क्या करता है |
|---|---|
| `terraform login` | HCP Terraform / Terraform Cloud के लिए API token सेव करता है। |
| `terraform logout` | सेव किया हुआ token हटाता है। |
| `terraform get` | सिर्फ़ modules download या update करता है। |
| `terraform test` | `.tftest.hcl` test फ़ाइलें चलाता है (Terraform 1.6+)। |
| `terraform providers lock` | कई platforms के लिए `.terraform.lock.hcl` को update करता है। |
| `terraform taint` / `untaint` | पुराने commands। इनकी जगह `apply -replace` इस्तेमाल करें। |

## उपयोगी environment variables

| Variable | उपयोग |
|---|---|
| `TF_LOG=DEBUG` | debug logs चालू करता है (`TRACE`, `DEBUG`, `INFO`, `WARN`, `ERROR`)। |
| `TF_LOG_PATH=tf.log` | logs को फ़ाइल में लिखता है। |
| `TF_VAR_env=dev` | input variable `env` की value तय करता है। |
| `TF_CLI_ARGS_plan="-parallelism=5"` | किसी command में default arguments जोड़ता है। |
| `TF_DATA_DIR` | `.terraform/` फ़ोल्डर कहाँ रखा जाए, यह बदलता है। |

PowerShell उदाहरण: `$env:TF_LOG="DEBUG"; terraform plan`
