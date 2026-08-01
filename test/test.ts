import { describe, it } from "node:test";
import { network } from "hardhat";

describe("ConfidentialSwap", function () {
  it("Test contract", async function () {
    const { viem } = await network.connect();

    const [signer0] = await viem.getWalletClients();
    const initialOwner = signer0.account.address;

    const instance = await viem.deployContract("ConfidentialSwap", [initialOwner]);
  });
});
