#!/usr/bin/env zx

const namespaces = [
  "aabenraa-main",
  "aalborg-main",
  "aarhus-main",
  "aero-main",
  "albertslund-main",
  "allerod-main",
  "assens-main",
  "ballerup-main",
  "billund-main",
  "bnf-main",
  "bornholm-main",
  "brondby-main",
  "bronderslev-main",
  "cms-school-main",
  "customizable-canary-main",
  "dragor-main",
  "egedal-main",
  "esbjerg-main",
  "faaborg-midtfyn-main",
  "favrskov-main",
  "faxe-main",
  "fredensborg-main",
  "fredericia-main",
  "frederiksberg-main",
  "frederikshavn-main",
  "frederikssund-main",
  "fureso-main",
  "gentofte-main",
  "gladsaxe-main",
  "glostrup-main",
  "greve-main",
  "gribskov-main",
  "guldborgsund-main",
  "haderslev-main",
  "halsnaes-main",
  "hedensted-main",
  "helsingor-main",
  "herlev-main",
  "herning-main",
  "hillerod-main",
  "hjorring-main",
  "hoje-taastrup-main",
  "holbaek-main",
  "holstebro-main",
  "horsens-main",
  "horsholm-main",
  "hvidovre-main",
  "ikast-brande-main",
  "ishoj-main",
  "kalundborg-main",
  "kerteminde-main",
  "kobenhavn-main",
  "koge-main",
  "kolding-main",
  "laeso-main",
  "langeland-main",
  "lejre-main",
  "lolland-main",
  "lyngby-taarbaek-main",
  "mariagerfjord-main",
  "middelfart-main",
  "morso-main",
  "naestved-main",
  "norddjurs-main",
  "nordfyn-main",
  "nyborg-main",
  "odder-main",
  "odense-main",
  "odsherred-main",
  "randers-main",
  "rebild-main",
  "ringkobing-skjern-main",
  "ringsted-main",
  "rodovre-main",
  "roskilde-main",
  "rudersdal-main",
  "samso-main",
  "silkeborg-main",
  "skanderborg-main",
  "skive-main",
  "solrod2-main",
  "sonderborg-main",
  "soro-main",
  "stevns-main",
  "struer-main",
  "svendborg-main",
  "syddjurs-main",
  "sydslesvig-main",
  "taarnby-main",
  "thisted-main",
  "torshavn-main",
  "vallensbaek-main",
  "varde-main",
  "vejen-main",
  "vejle-main",
  "vesthimmerland-main",
  "viborg-main",
  "vordingborg-main",
]

const secretName = `${argv.secretName}`
if (!secretName || typeof secretName === "undefined" || secretName == "undefined") {
  throw Error("No 'secretName' provided, exiting.")
}

const keyValuesArg = `${argv.keyValues}`
if (!keyValuesArg || typeof keyValuesArg === "undefined" || keyValuesArg == "undefined" || !keyValuesArg.includes(":")) {
  throw Error("No 'keyValues' provided. There must be at least one key-value pair. Exiting")
}

let seal = `${argv.seal}`
if (!seal || typeof seal === "undefined" || seal == "true" || seal == "undefined") {
  seal = true;
}

console.log(`Creating secret named ${secretName} in all sites' templates folders at /gitops/dplplat02/sites/siteName`)
for await (const namespace of namespaces) {
  let keyValuePairs = [];
  if (keyValuesArg.includes(",")) {
    keyValuePairs = keyValuesArg.split(",");
  } else {
    keyValuePairs.push(keyValuesArg)
  }
  console.log(namespace)
  await createRepoSecret(namespace, secretName, keyValuePairs)
  if(seal == true) {
    await sealSecret(namespace, secretName)
    await removeUnsealedSecret(namespace, secretName)
  }
}

async function createRepoSecret(namespace, secretName, keyValues) {
  const fromLiterals = renderFromLiterals(keyValues);
  await $`kubectl create secret generic ${secretName} ${fromLiterals.map(literal => literal)} -n ${namespace} -o yaml --dry-run=client > ${namespace}/templates/${secretName}.yaml`
}

