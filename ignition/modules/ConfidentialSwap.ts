import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

export default buildModule("ConfidentialSwapModule", (m) => {

  // TODO: Set values for the constructor arguments below
  const confidentialSwap = m.contract("ConfidentialSwap", [initialOwner]);

  return { confidentialSwap };
});
