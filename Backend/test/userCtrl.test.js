const chai = require('chai');
const expect = chai.expect;
const sinon = require('sinon');
require('dotenv').config();
const { createUser, loginUserCtrl } = require('../controller/userCtrl');
const User = require('../models/userModel');

describe('User Controller', () => {
  let req, res;

  beforeEach(() => {
    res = {
      json: sinon.spy(),
      status: sinon.stub().returnsThis(),
      cookie: sinon.spy(),
    };
  });

  afterEach(() => {
    sinon.restore();
  });

  describe('createUser', () => {
    beforeEach(() => {
      req = {
        body: {
          email: 'test@example.com',
          firstname: 'Test',
          lastname: 'User',
          password: 'password123',
        },
      };
    });

    it('should create a new user if the user does not exist', async () => {
      sinon.stub(User, 'findOne').resolves(null);
      const newUser = { ...req.body, _id: 'someId' };
      sinon.stub(User, 'create').resolves(newUser);

      await createUser(req, res);

      expect(User.findOne.calledOnceWith({ email: 'test@example.com' })).to.be.true;
      expect(User.create.calledOnceWith(req.body)).to.be.true;
      expect(res.json.calledOnceWith(newUser)).to.be.true;
    });

    it('should throw an error if the user already exists', async () => {
      sinon.stub(User, 'findOne').resolves({ email: 'test@example.com' });

      try {
        await createUser(req, res);
      } catch (error) {
        expect(error.message).to.equal('User Already Exists');
      }
    });
  });

  describe('loginUserCtrl', () => {
    beforeEach(() => {
      req = {
        body: {
          email: 'test@example.com',
          password: 'password123',
        },
      };
    });

    it('should login a user with valid credentials', async () => {
      const mockUser = {
        _id: 'someId',
        email: 'test@example.com',
        firstname: 'Test',
        lastname: 'User',
        isPasswordMatched: sinon.stub().resolves(true),
      };
      sinon.stub(User, 'findOne').resolves(mockUser);
      sinon.stub(User, 'findByIdAndUpdate').resolves({});

      await loginUserCtrl(req, res);

      expect(User.findOne.calledOnceWith({ email: 'test@example.com' })).to.be.true;
      expect(mockUser.isPasswordMatched.calledOnceWith('password123')).to.be.true;
      expect(res.cookie.calledOnce).to.be.true;
      expect(res.json.calledOnce).to.be.true;
    });

    it('should throw an error with invalid credentials', async () => {
        sinon.stub(User, 'findOne').resolves(null);

        try {
          await loginUserCtrl(req, res);
        } catch (error) {
          expect(error.message).to.equal('Invalid Credentials');
        }
      });
  });
});
