import forge from "node-forge";
import { readFileSync } from "fs";

export interface Signer {
  sign(data: string): string;
}

export class DscSigner implements Signer {
  private privateKey: forge.pki.rsa.PrivateKey;

  constructor(keyPath: string, passphrase?: string) {
    const pem = readFileSync(keyPath, "utf-8");
    if (passphrase) {
      this.privateKey = forge.pki.decryptRsaPrivateKey(pem, passphrase);
    } else {
      this.privateKey = forge.pki.privateKeyFromPem(pem);
    }
  }

  sign(data: string): string {
    const p7 = forge.pkcs7.createSignedData();
    p7.content = forge.util.createBuffer(data, "utf8");
    p7.addSigner({
      key: this.privateKey,
      certificate: forge.pki.createCertificate(), // placeholder — real impl would load cert
      digestAlgorithm: forge.pki.oids.sha256,
    });
    p7.sign();
    const asn1 = p7.toAsn1();
    const der = forge.asn1.toDer(asn1).getBytes();
    return forge.util.encode64(der);
  }
}

export class NoopSigner implements Signer {
  sign(_data: string): string {
    return "NOOP_SIGNATURE";
  }
}
