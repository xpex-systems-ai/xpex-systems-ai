from __future__ import annotations
import json
import pathlib
import unittest

ROOT=pathlib.Path(__file__).resolve().parents[1]

class AssuranceInvariants(unittest.TestCase):
    def load(self, rel):
        return json.loads((ROOT/rel).read_text(encoding="utf-8"))

    def test_verified_live_systems_have_runtime_proof(self):
        index=self.load("data/company/system-index-v1.json")
        for item in index["systems"]:
            if item.get("runtime_status")!="VERIFIED_LIVE" or not item.get("system_pack"):
                continue
            card=self.load(item["system_pack"]+"system-card.json")
            self.assertIn(card["source"]["verification_status"],{"VERIFIED","VERIFIED_REPOSITORY"})
            self.assertIn(card["runtime"]["state_at_verification"],{"READY","SUCCESS"})
            self.assertTrue(card["runtime"].get("deployment_id"))
            self.assertTrue(card.get("evidence"))

    def test_formal_partner_claims_need_formal_status(self):
        reg=self.load("data/providers/provider-registry-v1.json")
        for provider in reg["providers"]:
            if provider.get("public_partner_claim"):
                self.assertIn(provider.get("relationship_status"),{"FORMAL_PARTNER","COSELL_PARTNER"})

    def test_agent_runtime_truth(self):
        reg=self.load("data/agents/agent-registry-v1.json")
        for agent in reg["agents"]:
            runtime=agent.get("runtime_status","")
            if runtime.startswith("NOT_DEPLOYED"):
                self.assertNotIn(agent.get("governance_status"),{"AUTONOMOUS_PRODUCTION","VERIFIED_AUTONOMOUS_RUNTIME"})

    def test_trust_passports_do_not_self_certify(self):
        for p in (ROOT/"data/trust/system-passports").glob("*.json"):
            d=json.loads(p.read_text())
            self.assertNotEqual(d.get("overall_trust_state"),"TP4_CONTINUOUSLY_ASSURED")
        for p in (ROOT/"data/trust/agent-passports").glob("*.json"):
            d=json.loads(p.read_text())
            self.assertNotEqual(d.get("overall_trust_state"),"TP4_CONTINUOUSLY_ASSURED")


    def test_examples_have_required_schema_fields(self):
        for name in ("agent-manifest", "ai-system-card"):
            with self.subTest(name=name):
                card = self.load(f"templates/{name}.example.json")
                schema = self.load(f"schemas/{name}.schema.json")
                self.assertFalse(set(schema["required"]) - set(card))
                if name == "ai-system-card":
                    self.assertIsInstance(card["intended_use"], str)
                    self.assertTrue(card["intended_use"].strip())
                    self.assertEqual(card["evidence"], [])  # no fictional evidence for example


    def test_due_diligence_distinguishes_site_metadata_from_runtime(self):
        text = (ROOT / "docs/TECHNICAL_DUE_DILIGENCE.md").read_text(encoding="utf-8")
        self.assertIn("G026 observed production deployment metadata (READY)", text)
        self.assertIn("does not establish current HTTP health", text)
        self.assertNotIn("public web platform and Trust Center are not yet deployed", text)

    def test_capability_manifest_requires_meaningful_boundary(self):
        schema = self.load("schemas/agent-capability-manifest.schema.json")
        props = schema["properties"]
        for field in ("agent_id", "name", "owner", "purpose"):
            self.assertIn(field, schema["required"])
            self.assertGreaterEqual(props[field]["minLength"], 1)
        for field, required in {
            "human_approval": {"required_for"},
            "limits": {"max_steps", "max_runtime_seconds", "max_retries", "daily_budget_usd"},
            "kill_switch": {"mechanism", "owner"}
        }.items():
            self.assertTrue(required <= set(props[field].get("required", [])))

    def test_plugin_policy_links(self):
        for name in ("xpex-enterprise-agent-api","xpex-gx-neural-copilot"):
            for file in ("plugin.json",".codex-plugin/plugin.json"):
                with self.subTest(plugin=name, file=file):
                    manifest = self.load(f"plugins/{name}/{file}")
                    ui = manifest["extensions"]["com.openai"]["interface"]
                    for key, view in (("privacyPolicyURL","privacy"),("termsOfServiceURL","terms")):
                        self.assertEqual(ui[key], f"https://xpex-systems-ai.vercel.app/?view={view}")


class RegistryFixtures(unittest.TestCase):
    """Exercise the actual validators against disposable synthetic records."""

    def setUp(self):
        import tempfile
        import shutil
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = pathlib.Path(tmp.name)
        (self.root / "scripts").mkdir()
        for script in ("system-registry", "trust-passports"):
            name = f"validate-{script}.py"
            shutil.copy(ROOT / "scripts" / name, self.root / "scripts" / name)
        self.index = {"systems":[{"system_id":"sample","slug":"sample","runtime_status":"VERIFIED_LIVE",
                                  "system_pack":"systems/sample/"}],
                      "truth":{"total_entries":1,"verified_live":1,"verified_staging":0}}
        self.card = {"system_id":"sample","product_id":"sample","runtime_status":"VERIFIED_LIVE",
                     "source":{"verification_status":"VERIFIED"},
                     "runtime":{"environment":"production","deployment_id":"demo","state_at_verification":"READY"},
                     "trust_passport":"data/trust/system-passports/sample.json",
                     "ai_bom":"systems/sample/ai-bom.json","evidence":["evidence/record.json"]}
        dims = "IDENTITY SOURCE_OWNERSHIP PERMISSIONS POLICY SECRETS EVALUATION CONTAINMENT RUNTIME EVIDENCE SUPPLY_CHAIN HUMAN_OVERSIGHT"
        self.passport = {"system_id":"sample","subject_type":"SYSTEM","overall_trust_state":"TP3_VERIFIED",
                         "dimensions":{k:{"status":"VERIFIED","evidence_refs":["systems/sample/evidence/record.json"]}
                                       for k in dims.split()}}
        self.bom = {"system_id":"sample","aibom_id":"fixture","deployment_id":"demo",
                    "models":[],"agents":[],"tools":[],"providers":[],"data_sources":[]}

    def run_check(self, script="system-registry"):
        import subprocess
        import sys
        records = {"data/company/system-index-v1.json":self.index,
                   "systems/sample/system-card.json":self.card,
                   self.card["trust_passport"]:self.passport, self.card["ai_bom"]:self.bom,
                   "systems/sample/evidence/record.json":{"system_id":"sample","public_safe":True}}
        for name, data in records.items():
            path = self.root / name
            path.parent.mkdir(parents=True,exist_ok=True)
            path.write_text(json.dumps(data),encoding="utf-8")
        (self.root / "systems/sample/README.md").touch()
        result = subprocess.run([sys.executable,str(self.root / "scripts" / f"validate-{script}.py")],
                              capture_output=True,text=True,timeout=10)

        self.assertEqual(result.returncode, 0 if "Validation OK" in result.stdout else 1)
        return result

    def test_control(self):
        for script in ("system-registry","trust-passports"):
            self.assertEqual(self.run_check(script).returncode,0)

    def test_pack_required(self):
        del self.index["systems"][0]["system_pack"]
        self.assertIn("verified status requires", self.run_check().stdout)

    def test_status_binding(self):
        self.card["runtime_status"]="UNKNOWN"
        self.assertIn("runtime_status mismatch",self.run_check().stdout)

    def test_passport_binding(self):
        self.passport["system_id"]="other"
        self.assertIn("passport mismatch",self.run_check().stdout)

    def test_bom_binding(self):
        self.bom["deployment_id"]="other"
        self.assertIn("AI-BOM mismatch",self.run_check().stdout)

    def test_environment(self):
        self.card["runtime"]["environment"]="staging"
        self.assertIn("environment mismatch",self.run_check().stdout)

    def test_verified_dimension_requires_evidence(self):
        self.passport["dimensions"]["RUNTIME"]["evidence_refs"]=[]
        self.assertIn("requires evidence",self.run_check("trust-passports").stdout)

    def test_no_vacuous_tp3(self):
        for dim in self.passport["dimensions"].values():
            dim["status"]="NOT_APPLICABLE"
        self.assertIn("material dimension required",self.run_check("trust-passports").stdout)

    def test_unknown_state(self):
        self.passport["overall_trust_state"]="UNRECOGNIZED"
        self.assertIn("invalid overall",self.run_check("trust-passports").stdout)

if __name__=="__main__":
    unittest.main()
