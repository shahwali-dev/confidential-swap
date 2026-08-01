import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

const ConfidentialSwapModule = buildModule("ConfidentialSwapModule", (m) => {
  const owner = m.getAccount(0);
  const confidentialSwap = m.contract("ConfidentialSwap", [owner]);
  return { confidentialSwap };
});

export default ConfidentialSwapModule;