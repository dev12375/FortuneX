import { HardhatEthersSigner } from "@nomicfoundation/hardhat-ethers/signers";
import { ethers, fhevm } from "hardhat";
import { expect } from "chai";
import { FhevmType } from "@fhevm/hardhat-plugin";

type Signers = {
  deployer: HardhatEthersSigner;
  alice: HardhatEthersSigner;
  bob: HardhatEthersSigner;
  charlie: HardhatEthersSigner;
};

async function deployFixture() {
  const factory = await ethers.getContractFactory("FOMO3D");
  const fomo3d = await factory.deploy();
  const fomo3dAddress = await fomo3d.getAddress();

  return { fomo3d, fomo3dAddress };
}

describe("FOMO3D Game Test", function () {
  let signers: Signers;
  let fomo3d: any;
  let fomo3dAddress: string;

  before(async function () {
    const ethSigners: HardhatEthersSigner[] = await ethers.getSigners();
    signers = {
      deployer: ethSigners[0],
      alice: ethSigners[1],
      bob: ethSigners[2],
      charlie: ethSigners[3],
    };
  });

  beforeEach(async () => {
    if (!fhevm.isMock) {
      throw new Error(`This hardhat test suite can only run in FHEVM mock environment`);
    }
    ({ fomo3d, fomo3dAddress } = await deployFixture());
  });

  describe("Contract Deployment", function () {
    it("should deploy contract correctly", async function () {
      expect(fomo3dAddress).to.be.a("string");
      expect(await fomo3d.owner()).to.equal(signers.deployer.address);
    });

    it("should have correct initial state", async function () {
      const gameStatus = await fomo3d.getGameStatus();
      expect(gameStatus.active).to.be.false;
      expect(gameStatus.roundId).to.equal(0);
      expect(gameStatus.prizePool).to.equal(0);
    });

    it("should have correct constants", async function () {
      expect(await fomo3d.ROUND_DURATION()).to.equal(10 * 60); // 10 minutes
      expect(await fomo3d.PRIZE_PERCENTAGE()).to.equal(95);
      expect(await fomo3d.FEE_PERCENTAGE()).to.equal(5);
      expect(await fomo3d.MIN_BET()).to.equal(ethers.parseEther("0.01"));
    });
  });

  describe("Game Management", function () {
    it("should allow owner to start game", async function () {
      await expect(fomo3d.connect(signers.deployer).startGame())
        .to.emit(fomo3d, "GameStarted")
        .withArgs(1, anyValue);

      const gameStatus = await fomo3d.getGameStatus();
      expect(gameStatus.active).to.be.true;
      expect(gameStatus.roundId).to.equal(1);
    });

    it("should not allow non-owner to start game", async function () {
      await expect(fomo3d.connect(signers.alice).startGame()).to.be.revertedWithCustomError(
        fomo3d,
        "OwnableUnauthorizedAccount"
      );
    });

    it("should not allow starting game when already active", async function () {
      await fomo3d.connect(signers.deployer).startGame();
      await expect(fomo3d.connect(signers.deployer).startGame()).to.be.revertedWith("Game is already active");
    });
  });

  describe("Betting Functionality", function () {
    beforeEach(async () => {
      await fomo3d.connect(signers.deployer).startGame();
    });

    it("should allow placing valid bets", async function () {
      const betAmount = ethers.parseEther("0.1");

      // Create encrypted input
      const encryptedInput = await fhevm
        .createEncryptedInput(fomo3dAddress, signers.alice.address)
        .add64(Number(betAmount))
        .encrypt();

      await expect(
        fomo3d.connect(signers.alice).placeBet(encryptedInput.handles[0], encryptedInput.inputProof, {
          value: betAmount,
        })
      )
        .to.emit(fomo3d, "BetPlaced")
        .withArgs(signers.alice.address, 1, anyValue, anyValue);

      const gameStatus = await fomo3d.getGameStatus();
      expect(gameStatus.leader).to.equal(signers.alice.address);
      expect(gameStatus.prizePool).to.equal(betAmount);
    });

    it("should reject bets below minimum", async function () {
      const betAmount = ethers.parseEther("0.005"); // Below 0.01 ETH minimum

      const encryptedInput = await fhevm
        .createEncryptedInput(fomo3dAddress, signers.alice.address)
        .add64(Number(betAmount))
        .encrypt();

      await expect(
        fomo3d.connect(signers.alice).placeBet(encryptedInput.handles[0], encryptedInput.inputProof, {
          value: betAmount,
        })
      ).to.be.revertedWith("Bet amount too small");
    });

    it("should extend game time with each bet", async function () {
      const betAmount = ethers.parseEther("0.1");

      // Place first bet
      let encryptedInput = await fhevm
        .createEncryptedInput(fomo3dAddress, signers.alice.address)
        .add64(Number(betAmount))
        .encrypt();

      await fomo3d.connect(signers.alice).placeBet(encryptedInput.handles[0], encryptedInput.inputProof, {
        value: betAmount,
      });

      const firstEndTime = (await fomo3d.getGameStatus()).endTime;

      // Wait a bit and place second bet
      await new Promise((resolve) => setTimeout(resolve, 1000));

      encryptedInput = await fhevm
        .createEncryptedInput(fomo3dAddress, signers.bob.address)
        .add64(Number(betAmount))
        .encrypt();

      await fomo3d.connect(signers.bob).placeBet(encryptedInput.handles[0], encryptedInput.inputProof, {
        value: betAmount,
      });

      const secondEndTime = (await fomo3d.getGameStatus()).endTime;
      expect(secondEndTime).to.be.greaterThan(firstEndTime);

      const gameStatus = await fomo3d.getGameStatus();
      expect(gameStatus.leader).to.equal(signers.bob.address);
      expect(gameStatus.prizePool).to.equal(betAmount * 2n);
    });

    it("should not allow betting when game is not active", async function () {
      // End the started game first by manipulating time
      await ethers.provider.send("evm_increaseTime", [11 * 60]); // 11 minutes
      await ethers.provider.send("evm_mine", []);

      const betAmount = ethers.parseEther("0.1");
      const encryptedInput = await fhevm
        .createEncryptedInput(fomo3dAddress, signers.alice.address)
        .add64(Number(betAmount))
        .encrypt();

      await expect(
        fomo3d.connect(signers.alice).placeBet(encryptedInput.handles[0], encryptedInput.inputProof, {
          value: betAmount,
        })
      ).to.be.revertedWith("Game is not active");
    });
  });

  describe("Game Ending and Prize Distribution", function () {
    beforeEach(async () => {
      await fomo3d.connect(signers.deployer).startGame();

      // Alice places a bet
      const betAmount = ethers.parseEther("1.0");
      const encryptedInput = await fhevm
        .createEncryptedInput(fomo3dAddress, signers.alice.address)
        .add64(Number(betAmount))
        .encrypt();

      await fomo3d.connect(signers.alice).placeBet(encryptedInput.handles[0], encryptedInput.inputProof, {
        value: betAmount,
      });
    });

    it("should not allow ending game before time expires", async function () {
      await expect(fomo3d.connect(signers.alice).endGame()).to.be.revertedWith("Game has not ended yet");
    });

    it("should allow ending game after time expires", async function () {
      // Fast forward time
      await ethers.provider.send("evm_increaseTime", [11 * 60]); // 11 minutes
      await ethers.provider.send("evm_mine", []);

      const aliceBalanceBefore = await ethers.provider.getBalance(signers.alice.address);
      const deployerBalanceBefore = await ethers.provider.getBalance(signers.deployer.address);

      await expect(fomo3d.connect(signers.bob).endGame())
        .to.emit(fomo3d, "GameEnded")
        .withArgs(1, signers.alice.address, anyValue, anyValue);

      const aliceBalanceAfter = await ethers.provider.getBalance(signers.alice.address);
      const deployerBalanceAfter = await ethers.provider.getBalance(signers.deployer.address);

      // Alice should receive 95% of the prize pool
      const expectedPrize = (ethers.parseEther("1.0") * 95n) / 100n;
      expect(aliceBalanceAfter - aliceBalanceBefore).to.equal(expectedPrize);

      // Deployer should receive 5% fee
      const expectedFee = (ethers.parseEther("1.0") * 5n) / 100n;
      expect(deployerBalanceAfter - deployerBalanceBefore).to.equal(expectedFee);

      const gameStatus = await fomo3d.getGameStatus();
      expect(gameStatus.active).to.be.false;
    });

    it("should prevent double finalization", async function () {
      // Fast forward time and end game
      await ethers.provider.send("evm_increaseTime", [11 * 60]);
      await ethers.provider.send("evm_mine", []);

      await fomo3d.connect(signers.bob).endGame();

      await expect(fomo3d.connect(signers.bob).endGame()).to.be.revertedWith("Game already finalized");
    });
  });

  describe("Privacy Features", function () {
    beforeEach(async () => {
      await fomo3d.connect(signers.deployer).startGame();

      // Alice places some bets
      for (let i = 0; i < 3; i++) {
        const betAmount = ethers.parseEther("0.1");
        const encryptedInput = await fhevm
          .createEncryptedInput(fomo3dAddress, signers.alice.address)
          .add64(Number(betAmount))
          .encrypt();

        await fomo3d.connect(signers.alice).placeBet(encryptedInput.handles[0], encryptedInput.inputProof, {
          value: betAmount,
        });
      }
    });

    it("should store encrypted bet amounts", async function () {
      const encryptedTotalBets = await fomo3d.getPlayerTotalBets(signers.alice.address);
      expect(encryptedTotalBets).to.be.a("string");
      expect(encryptedTotalBets.length).to.be.greaterThan(0);
    });

    it("should allow players to reveal their bets", async function () {
      const tx = await fomo3d.connect(signers.alice).revealMyBets();
      const receipt = await tx.wait();

      // In mock environment, we can't test the full decryption callback
      // but we can verify the function executes without error
      expect(receipt).to.not.be.null;
    });

    it("should track revealed players", async function () {
      // Initially no revealed players
      const initialRevealed = await fomo3d.getRevealedPlayers();
      expect(initialRevealed.length).to.equal(0);

      // Check revealed status
      const [amount, hasRevealed] = await fomo3d.getRevealedBets(signers.alice.address);
      expect(hasRevealed).to.be.false;
      expect(amount).to.equal(0);
    });
  });

  describe("Multiple Rounds", function () {
    it("should support starting new rounds after game ends", async function () {
      // Start and end first round
      await fomo3d.connect(signers.deployer).startGame();

      const betAmount = ethers.parseEther("0.5");
      const encryptedInput = await fhevm
        .createEncryptedInput(fomo3dAddress, signers.alice.address)
        .add64(Number(betAmount))
        .encrypt();

      await fomo3d.connect(signers.alice).placeBet(encryptedInput.handles[0], encryptedInput.inputProof, {
        value: betAmount,
      });

      await ethers.provider.send("evm_increaseTime", [11 * 60]);
      await ethers.provider.send("evm_mine", []);

      await fomo3d.connect(signers.bob).endGame();

      // Verify first round completed
      const round1 = await fomo3d.getRound(1);
      expect(round1.winner).to.equal(signers.alice.address);
      expect(round1.finalized).to.be.true;

      // Start second round
      await expect(fomo3d.connect(signers.deployer).startGame())
        .to.emit(fomo3d, "GameStarted")
        .withArgs(2, anyValue);

      const gameStatus = await fomo3d.getGameStatus();
      expect(gameStatus.roundId).to.equal(2);
      expect(gameStatus.active).to.be.true;
      expect(gameStatus.prizePool).to.equal(0); // Fresh start
    });
  });

  describe("Emergency Functions", function () {
    it("should allow owner to emergency stop", async function () {
      await fomo3d.connect(signers.deployer).startGame();

      await fomo3d.connect(signers.deployer).emergencyStop();

      const gameStatus = await fomo3d.getGameStatus();
      expect(gameStatus.active).to.be.false;
    });

    it("should not allow non-owner to emergency stop", async function () {
      await fomo3d.connect(signers.deployer).startGame();

      await expect(fomo3d.connect(signers.alice).emergencyStop()).to.be.revertedWithCustomError(
        fomo3d,
        "OwnableUnauthorizedAccount"
      );
    });
  });
});

// Helper for any value matching in events
const anyValue = require("@nomicfoundation/hardhat-chai-matchers/withArgs");
