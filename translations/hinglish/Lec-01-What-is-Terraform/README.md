# Terraform kya hai?

## Whiteboard notes

Class ke whiteboard se liya gaya text:

**Terraform (IaC)**

- Terraform pehli baar July 2014 mein aaya, us time ye AWS aur DigitalOcean ko support karta tha.
- Ise Mitchell Hashimoto ne banaya.
- Ye Go language mein likha gaya hai.
- Terraform multi-cloud aur hybrid cloud mein useful hai → OpenStack (Heat) + AWS.
- Terraform HashiCorp Configuration Language (HCL) use karta hai. Ye JSON jaisi hai, lekin easy aur human readable hai: `key = value`.

**IaC kya hai?**
Infrastructure as Code (IaC) matlab infrastructure ko manual process ki jagah code se manage aur provision karna.

**IaC ke do tareeke hain**
1. Imperative (jaise CloudFormation)
2. Declarative (jaise Terraform)

- **Imperative** approach desired configuration paane ke liye exact commands batata hai, aur un commands ko sahi order mein chalana padta hai. Imperative code ka example: ① VPC banao → ② Subnet banao.
- **Declarative** approach system ki desired state batata hai, yaani kaunse resources chahiye aur unki kya properties honi chahiye, aur IaC tool sab kuch aapke liye configure kar deta hai.

**Har cloud ka apna tool**
- AWS → CloudFormation
- Azure → ARM Template
- Google Cloud → Deployment Manager
- Sab ke liye ek tool → **Terraform**

## Terraform (IaC)

- Pehli baar **July 2014** mein release hua. Us time ye **AWS** aur **DigitalOcean** ko support karta tha.
- Ise **Mitchell Hashimoto** (HashiCorp ke co-founder) ne banaya.
- Ye **Go** language mein likha gaya hai.
- **Multi-cloud** aur **hybrid cloud** setup ke liye kaafi useful hai, jaise OpenStack (Heat ke saath) aur AWS ek saath.
- Ye **HashiCorp Configuration Language (HCL)** use karta hai. Ye JSON jaisi hai, lekin simple aur insaan ke padhne mein easy hai. Isme `key = value` pairs hote hain.

```hcl
resource "aws_vpc" "main" {
  cidr_block = "10.0.0.0/16"   # key = value
}
```

## IaC kya hai?

**Infrastructure as Code (IaC)** ka matlab hai infrastructure ko **manual process** (jaise cloud console mein click karna) ki jagah **code** se manage aur provision karna.

## IaC ke do tareeke

| | 1. Imperative | 2. Declarative |
|---|---|---|
| Aap batate ho | **Kaise**: exact commands, step by step | **Kya**: aapko final state kya chahiye |
| Order | Commands sahi order mein chalane padte hain | Tool khud order decide karta hai |
| Example | Scripts / CLI commands (jaise `aws ec2 create-vpc ...`, phir `create-subnet ...`) | **Terraform** |

### Imperative

Imperative approach mein desired configuration tak pahunchne ke liye exact commands likhe jaate hain. Phir un commands ko **sahi order mein** chalana padta hai.

Board par imperative code ka example:
1. Ek VPC banao
2. Uske andar ek subnet banao. Ye step 1 ke baad hi ho sakta hai.

### Declarative

Declarative approach mein **system ki desired state** batayi jaati hai: kaunse resources chahiye aur unki kya properties honi chahiye. **Uske baad IaC tool sab kuch aapke liye configure kar deta hai.**

> Note: Board par CloudFormation ko *Imperative* ke neeche likha gaya hai. Asal mein CloudFormation templates **declarative** hote hain. CloudFormation aur Terraform mein asli farak ye hai ki CloudFormation sirf AWS par chalta hai, jabki Terraform bahut saare clouds par (neeche dekho).

## Terraform kyun? Har cloud ke liye ek tool

Har cloud ka apna IaC tool hai:

| Cloud | Native IaC tool |
|---|---|
| AWS | CloudFormation |
| Azure | ARM Templates |
| Google Cloud | Deployment Manager |
| OpenStack | Heat |

Har provider ke liye alag tool seekhna mehenga padta hai. **Terraform in sab ki jagah ek tool aur ek language (HCL) deta hai.**

## Quick revision

- Terraform = HashiCorp ka open-source IaC tool, Go mein likha, 2014 mein release hua.
- IaC = infrastructure ko haath se nahi, code se manage karna.
- Imperative = *kaise* (order mein steps). Declarative = *kya* (final state). Terraform declarative hai.
- Terraform cloud-agnostic hai, isliye multi-cloud aur hybrid-cloud ke liye perfect hai.
